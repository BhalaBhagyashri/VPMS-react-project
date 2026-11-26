import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { asyncHandler, HttpError, requireFields } from '../utils/http.js';
import { randomOtp } from '../utils/crypto.js';
import { sendMail } from '../utils/mailer.js';
import { signToken, authenticate } from '../middleware/auth.js';
import { audit } from '../utils/audit.js';

const router = Router();
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const OTP_TTL = Number(process.env.OTP_TTL_MINUTES || 5);

const publicUser = (u) => ({
  id: u.id,
  roleKey: u.role_key,
  name: u.name,
  email: u.email,
  department: u.department,
  contractorId: u.contractor_id,
  mustChangePassword: u.must_change_pw,
});

/** Step 1: roleKey + username/email + password -> sends OTP, returns otpToken */
router.post('/login', asyncHandler(async (req, res) => {
  requireFields(req.body, ['roleKey', 'username', 'password']);
  const { roleKey, username, password } = req.body;
  const generic = new HttpError(401, 'Invalid credentials');

  const { rows } = await query(
    `SELECT * FROM users WHERE role_key = $1 AND (lower(email) = lower($2) OR lower(name) = lower($2)) LIMIT 1`,
    [roleKey, username.trim()]
  );
  const user = rows[0];
  if (!user) throw generic;

  if (user.locked_until && new Date(user.locked_until) > new Date())
    throw new HttpError(423, 'Account temporarily locked due to repeated failed attempts. Try again later.');
  if (user.status !== 'Active') throw new HttpError(403, 'This login is blocked. Contact your administrator.');
  if (user.valid_till && new Date(user.valid_till) < new Date(new Date().toDateString()))
    throw new HttpError(403, 'This login has expired. Contact your administrator.');

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    const attempts = user.failed_attempts + 1;
    await query('UPDATE users SET failed_attempts = $2, locked_until = $3 WHERE id = $1', [
      user.id, attempts >= MAX_ATTEMPTS ? 0 : attempts,
      attempts >= MAX_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60000) : null,
    ]);
    throw generic;
  }
  await query('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = $1', [user.id]);

  const otp = randomOtp();
  const otpHash = await bcrypt.hash(otp, 8);
  const ch = await query(
    `INSERT INTO otp_challenges (user_id, otp_hash, expires_at) VALUES ($1,$2, now() + ($3 || ' minutes')::interval) RETURNING id`,
    [user.id, otpHash, String(OTP_TTL)]
  );
  await sendMail({
    to: user.email,
    subject: 'VPMS sign-in code',
    text: `Your VPMS one-time code is ${otp}. It expires in ${OTP_TTL} minutes. Do not share it with anyone.`,
  });

  res.json({
    otpToken: ch.rows[0].id,
    message: 'OTP sent to your registered email',
    ...(process.env.NODE_ENV !== 'production' && { devOtp: otp }), // convenience for local testing only
  });
}));

/** Step 2: otpToken + otp -> JWT */
router.post('/verify-otp', asyncHandler(async (req, res) => {
  requireFields(req.body, ['otpToken', 'otp']);
  const { rows } = await query('SELECT * FROM otp_challenges WHERE id = $1', [req.body.otpToken]).catch(() => ({ rows: [] }));
  const ch = rows[0];
  if (!ch || ch.consumed || new Date(ch.expires_at) < new Date()) throw new HttpError(401, 'OTP expired. Please sign in again.');
  if (ch.attempts >= 5) throw new HttpError(429, 'Too many incorrect OTP attempts. Please sign in again.');

  const ok = await bcrypt.compare(String(req.body.otp).trim(), ch.otp_hash);
  if (!ok) {
    await query('UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = $1', [ch.id]);
    throw new HttpError(401, 'Incorrect OTP');
  }
  await query('UPDATE otp_challenges SET consumed = TRUE WHERE id = $1', [ch.id]);

  const u = (await query('SELECT * FROM users WHERE id = $1', [ch.user_id])).rows[0];
  req.user = { id: u.id, roleKey: u.role_key };
  audit(req, 'LOGIN', 'user', u.id);
  res.json({ token: signToken(u), user: publicUser(u) });
}));

router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const u = (await query('SELECT * FROM users WHERE id = $1', [req.user.id])).rows[0];
  res.json({ user: publicUser(u) });
}));

router.post('/change-password', authenticate, asyncHandler(async (req, res) => {
  requireFields(req.body, ['currentPassword', 'newPassword']);
  const { currentPassword, newPassword } = req.body;
  if (newPassword.length < 10 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword))
    throw new HttpError(400, 'New password must be 10+ characters with upper, lower case and a digit');
  const u = (await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id])).rows[0];
  if (!(await bcrypt.compare(currentPassword, u.password_hash))) throw new HttpError(401, 'Current password is incorrect');
  await query('UPDATE users SET password_hash = $2, must_change_pw = FALSE WHERE id = $1', [req.user.id, await bcrypt.hash(newPassword, 12)]);
  audit(req, 'CHANGE_PASSWORD', 'user', req.user.id);
  res.json({ message: 'Password updated' });
}));

export default router;
