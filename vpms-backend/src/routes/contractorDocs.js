import { Router } from 'express';
import { query, tx } from '../config/db.js';
import { asyncHandler, HttpError, requireFields } from '../utils/http.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

/* ---------- Firm profile documents (version controlled) ---------- */
const docShape = (r) => ({ id: r.id, type: r.doc_type, name: r.file_name, version: `v${r.version}`, modified: r.uploaded_at, url: `/api/files/${r.file_path}` });

// latest version of each document type + how many versions exist
router.get('/documents', asyncHandler(async (req, res) => {
  const cid = req.user.roleKey === 'contractor' ? req.user.contractorId : Number(req.query.contractorId);
  if (!cid) throw new HttpError(400, 'contractorId is required');
  const { rows } = await query(
    `SELECT DISTINCT ON (doc_type) d.*, (SELECT count(*) FROM contractor_documents x WHERE x.contractor_id = d.contractor_id AND x.doc_type = d.doc_type) AS history_count
     FROM contractor_documents d WHERE contractor_id = $1 ORDER BY doc_type, version DESC`, [cid]);
  res.json(rows.map((r) => ({ ...docShape(r), historyCount: r.history_count })));
}));

router.get('/documents/history', asyncHandler(async (req, res) => {
  requireFields(req.query, ['type']);
  const cid = req.user.roleKey === 'contractor' ? req.user.contractorId : Number(req.query.contractorId);
  const { rows } = await query('SELECT * FROM contractor_documents WHERE contractor_id=$1 AND doc_type=$2 ORDER BY version DESC', [cid, req.query.type]);
  res.json(rows.map(docShape));
}));

router.post('/documents', authorize('contractor'), upload.single('file'), asyncHandler(async (req, res) => {
  requireFields(req.body, ['type']);
  if (!req.file) throw new HttpError(400, 'File is required');
  const row = await tx(async (c) => {
    await c.query('SELECT pg_advisory_xact_lock($1)', [req.user.contractorId]);
    const v = (await c.query('SELECT COALESCE(MAX(version),0)+1 AS v FROM contractor_documents WHERE contractor_id=$1 AND doc_type=$2', [req.user.contractorId, req.body.type])).rows[0].v;
    return (await c.query(
      `INSERT INTO contractor_documents (contractor_id, doc_type, version, file_name, file_path, uploaded_by) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.user.contractorId, req.body.type, v, req.file.originalname, req.file.filename, req.user.id])).rows[0];
  });
  audit(req, 'UPLOAD_FIRM_DOC', 'contractor_document', row.id);
  res.status(201).json(docShape(row));
}));

/* ---------- Statutory compliance ---------- */
const compShape = (r) => ({ id: r.id, doc: r.head_name, firm: r.firm_name, po: r.po_no, period: r.period, validTill: r.valid_till, status: r.status, file: r.file_name, url: `/api/files/${r.file_path}`, uploaded: r.uploaded_at });

router.get('/compliance/heads', asyncHandler(async (_req, res) => {
  const { rows } = await query('SELECT id, head_name AS name, frequency FROM compliance_masters WHERE active ORDER BY id');
  res.json(rows);
}));

router.get('/compliance', asyncHandler(async (req, res) => {
  const scoped = req.user.roleKey === 'contractor';
  const { rows } = await query(
    `SELECT s.*, c.firm_name FROM compliance_submissions s JOIN contractors c ON c.id = s.contractor_id
     ${scoped ? 'WHERE s.contractor_id = $1' : ''} ORDER BY s.uploaded_at DESC`, scoped ? [req.user.contractorId] : []);
  res.json(rows.map(compShape));
}));

router.post('/compliance', authorize('contractor'), upload.single('file'), asyncHandler(async (req, res) => {
  requireFields(req.body, ['head']);
  if (!req.file) throw new HttpError(400, 'File is required');
  const head = (await query('SELECT head_name FROM compliance_masters WHERE head_name = $1 AND active', [req.body.head])).rows[0];
  if (!head) throw new HttpError(400, 'Unknown compliance head');
  const { rows } = await query(
    `INSERT INTO compliance_submissions (contractor_id, head_name, po_no, period, valid_till, file_name, file_path)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *, (SELECT firm_name FROM contractors WHERE id=$1) AS firm_name`,
    [req.user.contractorId, req.body.head, req.body.po || null, req.body.period || null, req.body.validTill || null, req.file.originalname, req.file.filename]);
  audit(req, 'UPLOAD_COMPLIANCE', 'compliance', rows[0].id);
  res.status(201).json(compShape(rows[0]));
}));

router.patch('/compliance/:id/review', authorize('safetyExecutive', 'safetyAdmin', 'hrExecutive'), asyncHandler(async (req, res) => {
  if (!['Verified', 'Rejected', 'Under Review', 'Expiring Soon'].includes(req.body.status)) throw new HttpError(400, 'Invalid status');
  const { rows } = await query(
    `UPDATE compliance_submissions SET status=$2, reviewed_by=$3 WHERE id=$1 RETURNING *, (SELECT firm_name FROM contractors WHERE id=contractor_id) AS firm_name`,
    [req.params.id, req.body.status, req.user.id]);
  if (!rows[0]) throw new HttpError(404, 'Submission not found');
  audit(req, 'REVIEW_COMPLIANCE', 'compliance', rows[0].id);
  res.json(compShape(rows[0]));
}));

export default router;
