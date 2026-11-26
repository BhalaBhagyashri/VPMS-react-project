import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { asyncHandler, HttpError, requireFields } from '../utils/http.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { randomPassword } from '../utils/crypto.js';
import { sendMail } from '../utils/mailer.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

// group -> which admin may manage which executive role
const GROUPS = {
  commercial: { admin: 'commercialAdmin', exec: 'commercialExecutive' },
  dept: { admin: 'deptAdmin', exec: 'deptExecutive' },
  safety: { admin: 'safetyAdmin', exec: 'safetyExecutive' },
  hr: { admin: 'hrAdmin', exec: 'hrExecutive' },
};

function group(req) {
  const g = GROUPS[req.params.group];
  if (!g) throw new HttpError(404, 'Unknown executive group');
  if (req.user.roleKey !== g.admin) throw new HttpError(403, 'Only the HOD/Admin of this department can manage its executive logins');
  return g;
}

const shape = (r) => ({ id: r.id, name: r.name, email: r.email, dept: r.department, validTill: r.valid_till, status: r.status });

async function createExec(g, admin, { name, email, dept, validTill }) {
  const temp = randomPassword();
  const { rows } = await query(
    `INSERT INTO users (role_key, name, email, department, password_hash, must_change_pw, valid_till, created_by)
     VALUES ($1,$2,lower($3),$4,$5,TRUE,$6,$7) RETURNING *`,
    [g.exec, name.trim(), email.trim(), dept || null, await bcrypt.hash(temp, 12), validTill || null, admin.id]
  );
  await sendMail({
    to: rows[0].email,
    subject: 'VPMS executive login created',
    text: `Hello ${name},\n\nYour VPMS login has been created.\nUsername: ${rows[0].email}\nTemporary password: ${temp}\n\nYou will receive a one-time code on each sign-in. Please change your password after first login.`,
  });
  return rows[0];
}

router.get('/:group', asyncHandler(async (req, res) => {
  const g = group(req);
  const { rows } = await query('SELECT * FROM users WHERE role_key = $1 ORDER BY created_at DESC', [g.exec]);
  res.json(rows.map(shape));
}));

router.post('/:group', asyncHandler(async (req, res) => {
  const g = group(req);
  requireFields(req.body, ['name', 'email']);
  const row = await createExec(g, req.user, req.body);
  audit(req, 'CREATE_EXEC_LOGIN', 'user', row.id);
  res.status(201).json(shape(row));
}));

/** Bulk create: body = { rows: [{name,email,dept,validTill}, ...] } (client parses the Excel/CSV) */
router.post('/:group/bulk', asyncHandler(async (req, res) => {
  const g = group(req);
  const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
  if (!rows.length) throw new HttpError(400, 'No rows supplied');
  if (rows.length > 500) throw new HttpError(400, 'Maximum 500 rows per upload');
  const created = [];
  const failed = [];
  for (const [i, r] of rows.entries()) {
    try {
      requireFields(r, ['name', 'email']);
      created.push(shape(await createExec(g, req.user, r)));
    } catch (e) {
      failed.push({ row: i + 1, email: r.email, reason: e.code === '23505' ? 'Email already registered' : e.message });
    }
  }
  audit(req, 'BULK_CREATE_EXEC_LOGIN', 'user', `${created.length} created`);
  res.status(207).json({ created, failed });
}));

router.patch('/:group/:id/toggle-status', asyncHandler(async (req, res) => {
  const g = group(req);
  const { rows } = await query(
    `UPDATE users SET status = CASE status WHEN 'Active' THEN 'Blocked' ELSE 'Active' END
     WHERE id = $1 AND role_key = $2 RETURNING *`,
    [req.params.id, g.exec]
  );
  if (!rows[0]) throw new HttpError(404, 'Executive not found');
  audit(req, 'TOGGLE_EXEC_STATUS', 'user', rows[0].id);
  res.json(shape(rows[0]));
}));

export default router;
