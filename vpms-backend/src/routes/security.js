import { Router } from 'express';
import { query } from '../config/db.js';
import { asyncHandler, HttpError, requireFields } from '../utils/http.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(authenticate, authorize('security', 'hrAdmin', 'hrExecutive', 'safetyAdmin', 'safetyExecutive'));

router.get('/access-log', asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 200, 1000);
  const where = [], p = [];
  if (req.query.event) { p.push(req.query.event); where.push(`event = $${p.length}`); }
  if (req.query.flagged === 'true') where.push('flag IS NOT NULL');
  p.push(limit);
  const { rows } = await query(`SELECT * FROM access_log ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY event_time DESC LIMIT $${p.length}`, p);
  res.json(rows.map((r) => ({ id: r.id, worker: r.subject_label, gate: r.gate, event: r.event, time: r.event_time, flag: r.flag })));
}));

/* ---------- Incidents ---------- */
const inc = (r) => ({ id: r.id, title: r.title, description: r.description, severity: r.severity, status: r.status, reportedBy: r.reporter, created: r.created_at });
const incSql = 'SELECT i.*, u.name AS reporter FROM incidents i LEFT JOIN users u ON u.id = i.reported_by';

router.get('/incidents', asyncHandler(async (_req, res) => {
  res.json((await query(`${incSql} ORDER BY i.created_at DESC`)).rows.map(inc));
}));
router.post('/incidents', authorize('security'), asyncHandler(async (req, res) => {
  requireFields(req.body, ['title']);
  const { rows } = await query('INSERT INTO incidents (title, description, severity, reported_by) VALUES ($1,$2,$3,$4) RETURNING id', [req.body.title, req.body.description || null, req.body.severity || 'Medium', req.user.id]);
  audit(req, 'CREATE_INCIDENT', 'incident', rows[0].id);
  res.status(201).json(inc((await query(`${incSql} WHERE i.id=$1`, [rows[0].id])).rows[0]));
}));
router.patch('/incidents/:id', authorize('security'), asyncHandler(async (req, res) => {
  if (!['Open', 'Investigating', 'Closed'].includes(req.body.status)) throw new HttpError(400, 'Invalid status');
  const { rows } = await query('UPDATE incidents SET status=$2 WHERE id=$1 RETURNING id', [req.params.id, req.body.status]);
  if (!rows[0]) throw new HttpError(404, 'Incident not found');
  res.json(inc((await query(`${incSql} WHERE i.id=$1`, [rows[0].id])).rows[0]));
}));

/* ---------- Emergency ---------- */
const em = (r) => ({ id: r.id, kind: r.kind, message: r.message, triggered: r.triggered_at, resolved: r.resolved_at });
router.get('/emergency', asyncHandler(async (_req, res) => {
  res.json((await query('SELECT * FROM emergency_events ORDER BY triggered_at DESC LIMIT 50')).rows.map(em));
}));
router.post('/emergency', authorize('security'), asyncHandler(async (req, res) => {
  requireFields(req.body, ['kind']);
  const { rows } = await query('INSERT INTO emergency_events (kind, message, triggered_by) VALUES ($1,$2,$3) RETURNING *', [req.body.kind, req.body.message || null, req.user.id]);
  audit(req, 'TRIGGER_EMERGENCY', 'emergency', rows[0].id);
  res.status(201).json(em(rows[0]));
}));
router.patch('/emergency/:id/resolve', authorize('security'), asyncHandler(async (req, res) => {
  const { rows } = await query('UPDATE emergency_events SET resolved_at = now() WHERE id=$1 AND resolved_at IS NULL RETURNING *', [req.params.id]);
  if (!rows[0]) throw new HttpError(404, 'Event not found or already resolved');
  res.json(em(rows[0]));
}));

export default router;
