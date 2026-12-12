import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError, toNewPassword, toStudentNumber, toText, toUsername } from '../utils/validate.js';
import { createToken } from '../utils/token.js';
import { counterIdsFor } from '../utils/staffCounters.js';

const router = Router();

// Creates the login token and the user details the app needs.
async function session(user) {
  const { id, username, full_name, role } = user;
  const token = createToken(id);
  // counter_ids: the counters a staff member can work at (empty = all counters).
  const counter_ids = role === 'staff' ? await counterIdsFor(id) : [];
  return { token, user: { id, username, full_name, role, counter_ids } };
}

// Anyone can register, but only ever as a student.
router.post('/register', async (req, res) => {
  const fullName = toText(req.body?.fullName, 'Full name', 100);
  const course = toText(req.body?.course, 'Course', 50);
  const section = toText(req.body?.section, 'Section', 20);
  const studentNumber = toStudentNumber(req.body?.studentNumber);
  const username = toUsername(req.body?.username);
  const password = toNewPassword(req.body?.password);

  const passwordHash = await bcrypt.hash(password, 10);
  let result;
  try {
    [result] = await pool.query(
      `INSERT INTO users (username, password_hash, full_name, role, course, section, student_number)
       VALUES (?, ?, ?, 'student', ?, ?, ?)`,
      [username, passwordHash, fullName, course, section, studentNumber]
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new HttpError(409, error.message.includes('uq_student_number')
        ? 'That student number already has an account.'
        : 'That username is already taken.');
    }
    throw error;
  }

  res.status(201).json(await session({ id: result.insertId, username, full_name: fullName, role: 'student' }));
});

router.post('/login', async (req, res) => {
  const username = toText(req.body?.username, 'Username', 50);
  // Not trimmed: it must match exactly what was typed when the account was made.
  const password = req.body?.password;
  if (typeof password !== 'string' || !password || password.length > 72) {
    throw new HttpError(400, 'Enter your password.');
  }
  const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new HttpError(401, 'Wrong username or password.');
  }

  // Only someone who knows the password is told that the account is blocked.
  if (!user.is_active) throw new HttpError(403, 'This account is blocked. Please see the admin.');

  res.json(await session(user));
});

router.get('/me', requireAuth, (req, res) => res.json(req.user));

export default router;
