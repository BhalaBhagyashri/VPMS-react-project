import jwt from 'jsonwebtoken';
import 'dotenv/config';
import { query } from '../config/db.js';
import { HttpError, asyncHandler } from '../utils/http.js';

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set in .env');

export const signToken = (user) =>
  jwt.sign({ sub: user.id, roleKey: user.role_key }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });

/** Verifies the Bearer token and re-checks the user in the DB (so blocked users lose access immediately). */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Authentication required');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Session expired or invalid. Please sign in again.');
  }

  const { rows } = await query(
    'SELECT id, role_key, name, email, department, contractor_id, status, valid_till FROM users WHERE id = $1',
    [payload.sub]
  );
  const u = rows[0];
  if (!u || u.status !== 'Active') throw new HttpError(401, 'Account is inactive');
  if (u.valid_till && new Date(u.valid_till) < new Date(new Date().toDateString())) {
    throw new HttpError(401, 'Login validity has expired');
  }

  req.user = {
    id: u.id,
    roleKey: u.role_key,
    name: u.name,
    email: u.email,
    department: u.department,
    contractorId: u.contractor_id,
  };
  next();
});

/** authorize('hrExecutive','hrAdmin') */
export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.roleKey)) {
    return next(new HttpError(403, 'You do not have permission to perform this action'));
  }
  next();
};
