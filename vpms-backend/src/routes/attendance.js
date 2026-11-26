import { Router } from 'express';
import crypto from 'node:crypto';
import { query, tx } from '../config/db.js';
import { asyncHandler, HttpError, requireFields } from '../utils/http.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

/**
 * Gate / Attendance Record Server (ARS) integration.
 * Authenticated with the shared X-ARS-KEY header (not a user JWT).
 * Body: { passNo | workerId, gate, event: 'IN'|'OUT', mode: 'Facial Recognition'|'RFID', zone }
 * Denies entry (and logs a flag) unless the worker has an Active, unexpired e-Pass.
 */
router.post('/punch', asyncHandler(async (req, res) => {
  const sent = Buffer.from(String(req.headers['x-ars-key'] || ''));
  const expected = Buffer.from(String(process.env.ARS_API_KEY || ''));
  if (!expected.length || sent.length !== expected.length || !crypto.timingSafeEqual(sent, expected))
    throw new HttpError(401, 'Invalid ARS key');

  requireFields(req.body, ['gate', 'event']);
  const { passNo, workerId, gate, event, mode, zone } = req.body;
  if (!['IN', 'OUT'].includes(event)) throw new HttpError(400, "event must be 'IN' or 'OUT'");
  if (!passNo && !workerId) throw new HttpError(400, 'passNo or workerId is required');

  const out = await tx(async (c) => {
    const row = (await c.query(
      `SELECT w.id, w.name, w.worker_code, w.status AS wstatus, p.status AS pstatus, p.valid_till
       FROM workers w LEFT JOIN e_passes p ON p.worker_id = w.id
       WHERE ${passNo ? 'p.pass_no = $1' : 'w.worker_code = $1'} LIMIT 1`, [passNo || workerId])).rows[0];

    const today = new Date().toISOString().slice(0, 10);
    const denyReason = !row ? 'Unregistered card / pass'
      : row.wstatus === 'Blocked' ? 'Blocked worker attempted entry'
      : row.pstatus !== 'Active' ? `e-Pass ${row.pstatus ?? 'not issued'}`
      : row.valid_till < today ? 'Expired e-Pass' : null;

    if (denyReason) {
      await c.query(`INSERT INTO access_log (worker_id, subject_label, gate, event, flag) VALUES ($1,$2,$3,'DENIED',$4)`,
        [row?.id ?? null, row?.name ?? `Unregistered ${passNo || workerId}`, gate, denyReason]);
      return { allowed: false, reason: denyReason };
    }

    await c.query(`INSERT INTO access_log (worker_id, subject_label, gate, event) VALUES ($1,$2,$3,$4)`, [row.id, row.name, gate, event]);
    if (event === 'IN') {
      await c.query(`INSERT INTO attendance (worker_id, work_date, time_in, zone, mode) VALUES ($1, CURRENT_DATE, localtime(0), $2, $3)`, [row.id, zone || null, mode || null]);
    } else {
      await c.query(
        `UPDATE attendance SET time_out = localtime(0) WHERE id = (
           SELECT id FROM attendance WHERE worker_id=$1 AND work_date=CURRENT_DATE AND time_out IS NULL ORDER BY id DESC LIMIT 1)`, [row.id]);
    }
    return { allowed: true, worker: row.name, workerId: row.worker_code };
  });
  res.status(out.allowed ? 200 : 403).json(out);
}));

router.use(authenticate);

const shape = (r) => ({
  worker: r.name, workerId: r.worker_code, firm: r.firm_name, date: r.work_date,
  timeIn: r.time_in ?? '—', timeOut: r.time_out ?? '—', zone: r.zone ?? '—', mode: r.mode ?? '—',
});

/** ?workerId=&date=YYYY-MM-DD&from=&to=&po=&month=YYYY-MM  (contractors only see their own firm) */
router.get('/', asyncHandler(async (req, res) => {
  const where = [], p = [];
  const add = (cond, v) => { p.push(v); where.push(cond.replace('?', `$${p.length}`)); };
  if (req.user.roleKey === 'contractor') add('w.contractor_id = ?', req.user.contractorId);
  if (req.query.workerId) add('w.worker_code = ?', req.query.workerId);
  if (req.query.date) add('a.work_date = ?', req.query.date);
  if (req.query.from) add('a.work_date >= ?', req.query.from);
  if (req.query.to) add('a.work_date <= ?', req.query.to);
  if (req.query.month) add(`to_char(a.work_date,'YYYY-MM') = ?`, req.query.month);
  if (req.query.po) add('w.po_ref LIKE ?', `${req.query.po}%`);
  const { rows } = await query(
    `SELECT a.*, w.name, w.worker_code, c.firm_name FROM attendance a
     JOIN workers w ON w.id = a.worker_id JOIN contractors c ON c.id = w.contractor_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY a.work_date DESC, a.time_in DESC LIMIT 2000`, p);
  res.json(rows.map(shape));
}));

/** Muster roll: everyone currently inside (IN today, no OUT yet) */
router.get('/muster', asyncHandler(async (req, res) => {
  if (!['security', 'hrExecutive', 'hrAdmin', 'safetyExecutive', 'safetyAdmin'].includes(req.user.roleKey)) throw new HttpError(403, 'Not permitted');
  const { rows } = await query(
    `SELECT a.*, w.name, w.worker_code, c.firm_name FROM attendance a
     JOIN workers w ON w.id = a.worker_id JOIN contractors c ON c.id = w.contractor_id
     WHERE a.work_date = CURRENT_DATE AND a.time_out IS NULL ORDER BY c.firm_name, w.name`);
  res.json({ count: rows.length, inside: rows.map(shape) });
}));

export default router;
