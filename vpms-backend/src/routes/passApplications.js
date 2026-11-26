import { Router } from 'express';
import { query, tx } from '../config/db.js';
import { asyncHandler, HttpError, requireFields } from '../utils/http.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { sendMail } from '../utils/mailer.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

export const STAGES = ['Submitted', 'Dept. Recommendation', 'Safety Recommendation', 'HR Recommendation', 'Security Approval', 'e-Pass Issued'];

// Which role acts on which stage (readyStage -> nextStage), mirroring the frontend RecommendationQueue props.
const WORKFLOW = {
  deptExecutive:   { ready: 0, next: 1 },
  safetyExecutive: { ready: 1, next: 2 },
  hrExecutive:     { ready: 2, next: 3 },
  security:        { ready: 3, next: 4 }, // approval triggers e-Pass issuance (-> stage 5)
};
const FEE = { Temporary: 200, Permanent: 500, Renewal: 300, Proprietor: 500 }; // INR - placeholder, confirm with MDL

const shape = (r) => ({
  dbId: r.id, id: r.app_no, worker: r.worker_name, workerId: r.worker_code, firm: r.firm_name, po: r.po_ref,
  type: r.pass_type, stage: r.stage, stageLabel: r.stage === -1 ? 'Rejected' : STAGES[r.stage],
  remarks: r.remarks, paymentStatus: r.payment_status, updated: r.updated_at, created: r.created_at,
  designation: r.designation, passNo: r.pass_no ?? null,
});

const baseSql = `
  SELECT a.*, w.name AS worker_name, w.worker_code, w.designation, c.firm_name, p.pass_no
  FROM pass_applications a
  JOIN workers w ON w.id = a.worker_id
  JOIN contractors c ON c.id = a.contractor_id
  LEFT JOIN e_passes p ON p.application_id = a.id`;

router.get('/', asyncHandler(async (req, res) => {
  const where = [], params = [];
  if (req.user.roleKey === 'contractor') { params.push(req.user.contractorId); where.push(`a.contractor_id = $${params.length}`); }
  if (req.query.stage !== undefined) { params.push(Number(req.query.stage)); where.push(`a.stage = $${params.length}`); }
  const { rows } = await query(`${baseSql} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY a.updated_at DESC`, params);
  res.json(rows.map(shape));
}));

router.get('/:id/history', asyncHandler(async (req, res) => {
  const app = (await query('SELECT id, contractor_id FROM pass_applications WHERE app_no = $1', [req.params.id])).rows[0];
  if (!app || (req.user.roleKey === 'contractor' && app.contractor_id !== req.user.contractorId)) throw new HttpError(404, 'Application not found');
  const { rows } = await query(
    `SELECT h.*, u.name AS actor_name FROM pass_history h LEFT JOIN users u ON u.id = h.actor_id WHERE application_id = $1 ORDER BY h.at`, [app.id]);
  res.json(rows.map((h) => ({ from: h.from_stage, to: h.to_stage, decision: h.decision, remarks: h.remarks, by: h.actor_name, role: h.actor_role, at: h.at })));
}));

/** Contractor submits: { workerId: 'W-10231', passType: 'New'|..., po, remarks } */
router.post('/', authorize('contractor'), asyncHandler(async (req, res) => {
  requireFields(req.body, ['workerId', 'passType']);
  const { workerId, passType, po, remarks } = req.body;
  if (!FEE[passType]) throw new HttpError(400, 'passType must be Temporary, Permanent, Renewal or Proprietor');

  const worker = (await query('SELECT id, status FROM workers WHERE worker_code = $1 AND contractor_id = $2', [workerId, req.user.contractorId])).rows[0];
  if (!worker) throw new HttpError(404, 'Worker not found in your firm');
  if (worker.status === 'Blocked') throw new HttpError(409, 'This worker is blocked and cannot be given a pass');
  const open = (await query('SELECT 1 FROM pass_applications WHERE worker_id = $1 AND stage BETWEEN 0 AND 4', [worker.id])).rows[0];
  if (open) throw new HttpError(409, 'An application for this worker is already in progress');

  const a = await tx(async (c) => {
    const row = (await c.query(
      `INSERT INTO pass_applications (worker_id, contractor_id, po_ref, pass_type, remarks, payment_amount)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [worker.id, req.user.contractorId, po || null, passType, remarks || null, FEE[passType]])).rows[0];
    await c.query(`INSERT INTO pass_history (application_id, from_stage, to_stage, decision, remarks, actor_id, actor_role)
                   VALUES ($1,NULL,0,'submitted',$2,$3,$4)`, [row.id, remarks || null, req.user.id, req.user.roleKey]);
    return row;
  });
  audit(req, 'SUBMIT_PASS_APP', 'pass_application', a.app_no);
  res.status(201).json({ id: a.app_no, stage: a.stage, amountDue: FEE[passType] });
}));

/**
 * Payment hook. The frontend simulates a gateway; plug the real MDL-approved gateway's
 * callback verification in here before marking 'Paid'.
 */
router.post('/:id/payment', authorize('contractor'), asyncHandler(async (req, res) => {
  requireFields(req.body, ['method', 'reference']);
  const { rows } = await query(
    `UPDATE pass_applications SET payment_status='Paid', payment_method=$3, payment_ref=$4, updated_at=now()
     WHERE app_no=$1 AND contractor_id=$2 RETURNING app_no, payment_status`,
    [req.params.id, req.user.contractorId, req.body.method, req.body.reference]);
  if (!rows[0]) throw new HttpError(404, 'Application not found');
  audit(req, 'PASS_PAYMENT', 'pass_application', rows[0].app_no);
  res.json({ id: rows[0].app_no, paymentStatus: rows[0].payment_status });
}));

/** Core workflow engine - one place enforces who may move which stage. */
async function decide(c, user, appNo, decision, remarks) {
  const rule = WORKFLOW[user.roleKey];
  if (!rule) throw new HttpError(403, 'Your role cannot act on pass applications');
  if (!['proceed', 'reject'].includes(decision)) throw new HttpError(400, "decision must be 'proceed' or 'reject'");
  if (decision === 'reject' && !String(remarks || '').trim()) throw new HttpError(400, 'Remarks are mandatory when holding/rejecting');

  const app = (await c.query('SELECT * FROM pass_applications WHERE app_no = $1 FOR UPDATE', [appNo])).rows[0];
  if (!app) throw new HttpError(404, `Application ${appNo} not found`);
  if (app.stage !== rule.ready) throw new HttpError(409, `${appNo} is not awaiting your action (current stage: ${app.stage === -1 ? 'Rejected' : STAGES[app.stage]})`);
  if (app.payment_status !== 'Paid') throw new HttpError(409, `${appNo}: pass fee payment is pending`);

  let to = decision === 'reject' ? -1 : rule.next;
  await c.query('UPDATE pass_applications SET stage=$2, remarks=$3, updated_at=now() WHERE id=$1', [app.id, to, remarks || null]);
  await c.query(`INSERT INTO pass_history (application_id, from_stage, to_stage, decision, remarks, actor_id, actor_role)
                 VALUES ($1,$2,$3,$4,$5,$6,$7)`, [app.id, app.stage, to, decision, remarks || null, user.id, user.roleKey]);

  let passNo = null;
  if (to === 4) {
    // Final security approval -> issue e-Pass
    const w = (await c.query('SELECT worker_code FROM workers WHERE id = $1', [app.worker_id])).rows[0];
    const po = app.po_ref ? (await c.query('SELECT validity, end_date FROM purchase_orders WHERE po_no = split_part($1, \' | \', 1)', [app.po_ref])).rows[0] : null;
    const oneYear = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10);
    const planned = app.pass_type === 'Temporary' ? new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10) : oneYear;
    const poEnd = po?.validity || po?.end_date;
    const validTill = poEnd && poEnd < planned ? poEnd : planned;
    passNo = `PASS-WK-${w.worker_code.replace('W-', '')}`;
    await c.query(
      `INSERT INTO e_passes (pass_no, application_id, worker_id, valid_till, qr_payload)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (pass_no) DO UPDATE SET application_id = EXCLUDED.application_id, valid_till = EXCLUDED.valid_till,
                                           status = 'Active', issued_at = now()`,
      [passNo, app.id, app.worker_id, validTill, `${passNo}|${w.worker_code}|${validTill}`]);
    await c.query(`UPDATE workers SET status = 'Active' WHERE id = $1 AND status = 'Pending'`, [app.worker_id]);
    to = 5;
    await c.query('UPDATE pass_applications SET stage = 5 WHERE id = $1', [app.id]);
    await c.query(`INSERT INTO pass_history (application_id, from_stage, to_stage, decision, remarks, actor_id, actor_role)
                   VALUES ($1,4,5,'issued',$2,$3,$4)`, [app.id, `e-Pass ${passNo} issued`, user.id, user.roleKey]);
  }

  // notify contractor
  const ct = (await c.query('SELECT id, firm_name, email FROM contractors WHERE id = $1', [app.contractor_id])).rows[0];
  const subject = decision === 'reject'
    ? `Pass application ${app.app_no} held/rejected - see remarks`
    : to === 5 ? `Pass application ${app.app_no} approved - e-Pass issued` : `Pass application ${app.app_no} moved to ${STAGES[to]}`;
  await c.query(`INSERT INTO notifications (contractor_id, to_label, channel, subject, body, sent_by) VALUES ($1,$2,'Email',$3,$4,$5)`,
    [ct.id, ct.firm_name, subject, remarks || null, user.id]);
  return { id: app.app_no, stage: to, passNo, mailTo: ct.email, subject, remarks };
}

router.post('/:id/decision', authorize(...Object.keys(WORKFLOW)), asyncHandler(async (req, res) => {
  const out = await tx((c) => decide(c, req.user, req.params.id, req.body.decision, req.body.remarks));
  sendMail({ to: out.mailTo, subject: out.subject, text: out.remarks || out.subject });
  audit(req, `PASS_${String(req.body.decision).toUpperCase()}`, 'pass_application', out.id);
  res.json({ id: out.id, stage: out.stage, passNo: out.passNo });
}));

/** Bulk decision for the "select multiple" UI: { ids: ['APP-58019', ...], decision, remarks } - all-or-nothing */
router.post('/bulk-decision', authorize(...Object.keys(WORKFLOW)), asyncHandler(async (req, res) => {
  const { ids, decision, remarks } = req.body;
  if (!Array.isArray(ids) || !ids.length) throw new HttpError(400, 'Select at least one application');
  if (ids.length > 100) throw new HttpError(400, 'Maximum 100 applications at a time');
  const results = await tx(async (c) => {
    const out = [];
    for (const id of ids) out.push(await decide(c, req.user, id, decision, remarks));
    return out;
  });
  results.forEach((o) => sendMail({ to: o.mailTo, subject: o.subject, text: o.remarks || o.subject }));
  audit(req, `BULK_PASS_${String(decision).toUpperCase()}`, 'pass_application', ids.join(','));
  res.json({ updated: results.map(({ id, stage, passNo }) => ({ id, stage, passNo })) });
}));

export default router;
