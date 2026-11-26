import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query, tx } from '../config/db.js';
import { asyncHandler, HttpError, requireFields, emptyToNull, toInt } from '../utils/http.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { randomPassword } from '../utils/crypto.js';
import { sendMail } from '../utils/mailer.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(authenticate, authorize('commercialAdmin', 'commercialExecutive'));

const shape = (r) => ({
  id: r.id, poNo: r.po_no, department: r.department, contractor: r.contractor_name, email: r.email,
  start: r.start_date, end: r.end_date, qty: r.qty, validity: r.validity,
  status: r.status, mail: r.mail_status, document: r.document_path ? r.document_path.split('/').pop() : 'No Document',
  documentUrl: r.document_path ? `/api/files/${r.document_path}` : null,
});

const DEPARTMENTS = ['SB-Commercial', 'SB-Material Purchase', 'SB-Project Management', 'OTS', 'IT Purchase'];

function validate(b) {
  requireFields(b, ['poNo', 'department', 'contractor', 'email']);
  if (!/^\S+@\S+\.\S+$/.test(b.email)) throw new HttpError(400, 'Invalid email address');
  if (!DEPARTMENTS.includes(b.department)) throw new HttpError(400, 'Invalid contract awarding department');
  if (b.start && b.end && b.end < b.start) throw new HttpError(400, 'End date cannot be before start date');
}

const insertSql = `INSERT INTO purchase_orders
  (po_no, department, contractor_name, email, start_date, end_date, qty, validity, document_path, created_by)
  VALUES ($1,$2,$3,lower($4),$5,$6,$7,$8,$9,$10) RETURNING *`;
const vals = (b, docPath, uid) => [
  b.poNo.trim(), b.department, b.contractor.trim(), b.email.trim(),
  emptyToNull(b.start), emptyToNull(b.end), toInt(b.qty), emptyToNull(b.validity), docPath, uid,
];

router.get('/', asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT * FROM purchase_orders ORDER BY created_at DESC');
  res.json(rows.map(shape));
}));

// multipart: fields + optional "document" file (PDF)
router.post('/', authorize('commercialExecutive'), upload.single('document'), asyncHandler(async (req, res) => {
  validate(req.body);
  const { rows } = await query(insertSql, vals(req.body, req.file?.filename ?? null, req.user.id));
  audit(req, 'CREATE_PO', 'purchase_order', rows[0].po_no);
  res.status(201).json(shape(rows[0]));
}));

/** Bulk import: { rows: [{poNo, department, contractor, email, start, end, qty, validity}] } */
router.post('/bulk', authorize('commercialExecutive'), asyncHandler(async (req, res) => {
  const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
  if (!rows.length) throw new HttpError(400, 'No rows supplied');
  if (rows.length > 1000) throw new HttpError(400, 'Maximum 1000 rows per import');
  const created = [], failed = [];
  for (const [i, r] of rows.entries()) {
    try {
      validate(r);
      created.push(shape((await query(insertSql, vals(r, null, req.user.id))).rows[0]));
    } catch (e) {
      failed.push({ row: i + 1, poNo: r.poNo, reason: e.code === '23505' ? 'PO number already exists' : e.message });
    }
  }
  audit(req, 'BULK_IMPORT_PO', 'purchase_order', `${created.length} created`);
  res.status(207).json({ created, failed });
}));

router.put('/:id', authorize('commercialExecutive'), upload.single('document'), asyncHandler(async (req, res) => {
  validate(req.body);
  const b = req.body;
  const { rows } = await query(
    `UPDATE purchase_orders SET department=$2, contractor_name=$3, email=lower($4), start_date=$5, end_date=$6,
       qty=$7, validity=$8, document_path = COALESCE($9, document_path)
     WHERE id=$1 AND status <> 'Approved' RETURNING *`,
    [req.params.id, b.department, b.contractor, b.email, emptyToNull(b.start), emptyToNull(b.end), toInt(b.qty), emptyToNull(b.validity), req.file?.filename ?? null]
  );
  if (!rows[0]) throw new HttpError(404, 'PO not found, or already approved (approved POs cannot be edited)');
  audit(req, 'UPDATE_PO', 'purchase_order', rows[0].po_no);
  res.json(shape(rows[0]));
}));

/** Approve: creates the contractor firm + login and emails credentials. */
router.post('/:id/approve', asyncHandler(async (req, res) => {
  const result = await tx(async (c) => {
    const po = (await c.query('SELECT * FROM purchase_orders WHERE id = $1 FOR UPDATE', [req.params.id])).rows[0];
    if (!po) throw new HttpError(404, 'PO not found');
    if (po.status === 'Approved') throw new HttpError(409, 'PO already approved');

    const firm = (await c.query(
      `INSERT INTO contractors (firm_name, email) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET firm_name = EXCLUDED.firm_name RETURNING id`,
      [po.contractor_name, po.email]
    )).rows[0];

    let tempPassword = null;
    const existing = (await c.query('SELECT id FROM users WHERE email = $1', [po.email])).rows[0];
    if (!existing) {
      tempPassword = randomPassword();
      await c.query(
        `INSERT INTO users (role_key, name, email, password_hash, must_change_pw, contractor_id, valid_till, created_by)
         VALUES ('contractor',$1,$2,$3,TRUE,$4,$5,$6)`,
        [po.contractor_name, po.email, await bcrypt.hash(tempPassword, 12), firm.id, po.validity || po.end_date, req.user.id]
      );
    }
    const updated = (await c.query(
      `UPDATE purchase_orders SET status='Approved', contractor_id=$2, approved_by=$3, approved_at=now() WHERE id=$1 RETURNING *`,
      [po.id, firm.id, req.user.id]
    )).rows[0];
    return { updated, tempPassword };
  });

  const { updated, tempPassword } = result;
  const text = tempPassword
    ? `Dear ${updated.contractor_name},\n\nPO ${updated.po_no} has been approved. Your VPMS contractor login:\nUsername: ${updated.email}\nTemporary password: ${tempPassword}\n\nYou will receive a one-time code on each sign-in. Please change your password after first login.`
    : `Dear ${updated.contractor_name},\n\nPO ${updated.po_no} has been approved and linked to your existing VPMS login.`;
  const sent = await sendMail({ to: updated.email, subject: `PO ${updated.po_no} approved - VPMS access`, text });
  const final = (await query('UPDATE purchase_orders SET mail_status=$2 WHERE id=$1 RETURNING *', [updated.id, sent ? 'Credentials Sent' : 'Mail Failed'])).rows[0];
  audit(req, 'APPROVE_PO', 'purchase_order', final.po_no);
  res.json(shape(final));
}));

router.post('/:id/block', asyncHandler(async (req, res) => {
  const { rows } = await query(`UPDATE purchase_orders SET status='Blocked' WHERE id=$1 RETURNING *`, [req.params.id]);
  if (!rows[0]) throw new HttpError(404, 'PO not found');
  audit(req, 'BLOCK_PO', 'purchase_order', rows[0].po_no);
  res.json(shape(rows[0]));
}));

export default router;
