import { Router } from 'express';
import { query } from '../config/db.js';
import { asyncHandler, HttpError, requireFields, emptyToNull } from '../utils/http.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

const shape = (r) => ({
  id: r.record_no, worker: r.name, workerId: r.worker_code, contractor: r.firm_name, course: r.course,
  date: r.training_date, validity: r.validity, status: r.status, document: r.document_path ? r.document_path : null,
  documentUrl: r.document_path ? `/api/files/${r.document_path}` : null,
});
const sql = `SELECT t.*, w.name, w.worker_code, c.firm_name FROM training_records t
  JOIN workers w ON w.id = t.worker_id JOIN contractors c ON c.id = w.contractor_id`;

router.get('/training', authorize('safetyExecutive', 'safetyAdmin', 'hrExecutive', 'contractor'), asyncHandler(async (req, res) => {
  const scoped = req.user.roleKey === 'contractor';
  const { rows } = await query(`${sql} ${scoped ? 'WHERE w.contractor_id = $1' : ''} ORDER BY t.training_date DESC`, scoped ? [req.user.contractorId] : []);
  res.json(rows.map(shape));
}));

// multipart: workerId (W-xxxxx), course, date, validity, document(file)
router.post('/training', authorize('safetyExecutive'), upload.single('document'), asyncHandler(async (req, res) => {
  requireFields(req.body, ['workerId', 'course', 'date']);
  const w = (await query('SELECT id FROM workers WHERE worker_code = $1', [req.body.workerId])).rows[0];
  if (!w) throw new HttpError(404, 'Worker not found');
  if (req.body.validity && req.body.validity < req.body.date) throw new HttpError(400, 'Validity cannot be before the training date');
  const ins = await query(
    `INSERT INTO training_records (worker_id, course, training_date, validity, document_path, recorded_by) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [w.id, req.body.course, req.body.date, emptyToNull(req.body.validity), req.file?.filename ?? null, req.user.id]);
  const { rows } = await query(`${sql} WHERE t.id = $1`, [ins.rows[0].id]);
  audit(req, 'ADD_TRAINING', 'training', rows[0].record_no);
  res.status(201).json(shape(rows[0]));
}));

/* ---------- Compliance document masters (Safety Admin) ---------- */
router.get('/compliance-masters', asyncHandler(async (_req, res) => {
  const { rows } = await query('SELECT id, head_name AS name, frequency, active FROM compliance_masters ORDER BY id');
  res.json(rows);
}));
router.post('/compliance-masters', authorize('safetyAdmin'), asyncHandler(async (req, res) => {
  requireFields(req.body, ['name']);
  const { rows } = await query('INSERT INTO compliance_masters (head_name, frequency) VALUES ($1,$2) RETURNING id, head_name AS name, frequency, active', [req.body.name.trim(), req.body.frequency || 'Monthly']);
  audit(req, 'ADD_COMPLIANCE_HEAD', 'compliance_master', rows[0].id);
  res.status(201).json(rows[0]);
}));
router.patch('/compliance-masters/:id/toggle', authorize('safetyAdmin'), asyncHandler(async (req, res) => {
  const { rows } = await query('UPDATE compliance_masters SET active = NOT active WHERE id=$1 RETURNING id, head_name AS name, frequency, active', [req.params.id]);
  if (!rows[0]) throw new HttpError(404, 'Not found');
  res.json(rows[0]);
}));

export default router;
