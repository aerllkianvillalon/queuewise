import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { HttpError } from '../utils/validate.js';
import { counterIdsFor } from '../utils/staffCounters.js';

// Checks the token, then loads the user so deleted accounts lose access.
export async function requireAuth(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) throw new HttpError(401, 'Please log in.');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Your session expired. Please log in again.');
  }

  const [rows] = await pool.query(
    `SELECT id, username, full_name, role, is_active
       FROM users WHERE id = ?`,
    [payload.id]
  );
  if (!rows.length) throw new HttpError(401, 'Account not found.');
  const { is_active: isActive, ...user } = rows[0];
  if (!isActive) throw new HttpError(401, 'This account is blocked. Please see the admin.');
  user.counter_ids = user.role === 'staff' ? await counterIdsFor(user.id) : [];
  req.user = user;
  next();
}

export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new HttpError(403, 'You are not allowed to do this.');
  }
  next();
};
