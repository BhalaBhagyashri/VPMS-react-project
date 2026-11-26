import { Router } from 'express';
import { query } from '../config/db.js';
import { asyncHandler, HttpError } from '../utils/http.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

const shape = (r) => ({
  passNo: r.pass_no, workerId: r.worker_code, worker: r.name, designation: r.designation, firm: r.firm_name,
  issued: r.issued_at, validTill: r.valid_till, status: r.valid_till < new Date().toISOString().slice(0, 10) && r.status === 'Active' ? 'Expired' : r.status,
  qr: r.qr_payload,
});
const sql = `SELECT p.*, w.worker_code, w.name, w.designation, c.firm_name
  FROM e_passes p JOIN workers w ON w.id = p.worker_id JOIN contractors c ON c.id = w.contractor_id`;

router.get('/', asyncHandler(async (req, res) => {
  const scoped = req.user.roleKey === 'contractor';
  const { rows } = await query(`${sql} ${scoped ? 'WHERE w.contractor_id = $1' : ''} ORDER BY p.issued_at DESC`, scoped ? [req.user.contractorId] : []);
  res.json(rows.map(shape));
}));

router.get('/:passNo', asyncHandler(async (req, res) => {
  const { rows } = await query(`${sql} WHERE p.pass_no = $1`, [req.params.passNo]);
  if (!rows[0]) throw new HttpError(404, 'Pass not found');
  res.json(shape(rows[0]));
}));

router.patch('/:passNo/revoke', authorize('security', 'hrExecutive', 'hrAdmin'), asyncHandler(async (req, res) => {
  const { rows } = await query(`UPDATE e_passes SET status='Revoked' WHERE pass_no=$1 RETURNING pass_no, worker_id`, [req.params.passNo]);
  if (!rows[0]) throw new HttpError(404, 'Pass not found');
  await query(`UPDATE workers SET status='Blocked' WHERE id=$1`, [rows[0].worker_id]);
  audit(req, 'REVOKE_PASS', 'e_pass', rows[0].pass_no);
  res.json({ passNo: rows[0].pass_no, status: 'Revoked' });
}));

export default router;
