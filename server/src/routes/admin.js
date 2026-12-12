// Admin CRUD: counters, service types and user accounts (students and staff)
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, toId, toNewPassword, toStudentNumber, toText, toUsername } from '../utils/validate.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

// Adds list, create, update and delete routes for one table.
// Table and column names come only from this file. User values use ? placeholders.
function addCrud(path, { table, select, where = '1 = 1', read, fixed = {}, inUseMessage }) {
  router.get(path, async (req, res) => {
    const [rows] = await pool.query(`SELECT ${select} FROM ${table} WHERE ${where} ORDER BY id`);
    res.json(rows);
  });

  router.post(path, async (req, res) => {
    const data = { ...(await read(req.body || {}, true)), ...fixed };
    const [result] = await pool.query(`INSERT INTO ${table} SET ?`, [data]);
    res.status(201).json({ id: result.insertId });
  });

  router.put(`${path}/:id`, async (req, res) => {
    const data = await read(req.body || {}, false);
    const [result] = await pool.query(
      `UPDATE ${table} SET ? WHERE id = ? AND ${where}`,
      [data, toId(req.params.id)]
    );
    if (!result.affectedRows) throw new HttpError(404, 'Record not found.');
    res.json({ message: 'Saved.' });
  });

  router.delete(`${path}/:id`, async (req, res) => {
    let result;
    try {
      [result] = await pool.query(
        `DELETE FROM ${table} WHERE id = ? AND ${where}`,
        [toId(req.params.id)]
      );
    } catch (error) {
      if (inUseMessage && error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new HttpError(409, inUseMessage);
      }
      throw error;
    }
    if (!result.affectedRows) throw new HttpError(404, 'Record not found.');
    res.json({ message: 'Deleted.' });
  });
}

const toFlag = (value) => (String(value) === '0' || value === false ? 0 : 1);

addCrud('/counters', {
  table: 'counters',
  select: 'id, name, prefix, is_active',
  read: (body) => {
    const prefix = toText(body.prefix, 'Prefix', 1).toUpperCase();
    if (!/^[A-Z]$/.test(prefix)) throw new HttpError(400, 'Prefix must be one letter.');
    return { name: toText(body.name, 'Name', 50), prefix, is_active: toFlag(body.is_active) };
  },
});

addCrud('/service-types', {
  table: 'service_types',
  select: 'id, counter_id, name, is_active',
  read: (body) => ({
    counter_id: toId(body.counter_id, 'counter'),
    name: toText(body.name, 'Name', 80),
    is_active: toFlag(body.is_active),
  }),
});

// User accounts: students and staff. Admin accounts are not listed here.
const accountRoles = ['student', 'staff'];

// Checks the form for one account type. Role-only columns are cleared for the other type.
async function readUser(body, role, isNew) {
  const data = {
    username: toUsername(body.username),
    full_name: toText(body.full_name, 'Full name', 100),
    is_active: toFlag(body.is_active),
  };
  if (role === 'student') {
    data.student_number = toStudentNumber(body.student_number);
    data.course = toText(body.course, 'Course', 50);
    data.section = toText(body.section, 'Section', 20);
    data.counter_id = null;
  } else {
    // counter_id 0 means "all counters" in the form.
    data.counter_id = String(body.counter_id) === '0' ? null : toId(body.counter_id, 'counter');
    data.student_number = null;
    data.course = null;
    data.section = null;
  }
  // On edit, a blank password means "keep the old one".
  if (isNew || body.password) {
    data.password_hash = await bcrypt.hash(toNewPassword(body.password), 10);
  }
  return data;
}

function duplicateMessage(error) {
  if (error.code !== 'ER_DUP_ENTRY') return null;
  return error.message.includes('uq_student_number')
    ? 'That student number already has an account.'
    : 'That username is already taken.';
}

router.get('/users', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, username, full_name, role, course, section, student_number,
            COALESCE(counter_id, 0) AS counter_id, is_active
       FROM users WHERE role IN ('student', 'staff') ORDER BY id`
  );
  res.json(rows);
});

router.post('/users', async (req, res) => {
  const role = req.body?.role;
  if (!accountRoles.includes(role)) throw new HttpError(400, 'Choose an account type.');
  const data = { ...(await readUser(req.body, role, true)), role };
  try {
    const [result] = await pool.query('INSERT INTO users SET ?', [data]);
    res.status(201).json({ id: result.insertId });
  } catch (error) {
    const message = duplicateMessage(error);
    if (message) throw new HttpError(409, message);
    throw error;
  }
});

// The account type cannot be changed, so the stored role decides which fields apply.
router.put('/users/:id', async (req, res) => {
  const id = toId(req.params.id);
  const [found] = await pool.query(
    "SELECT role FROM users WHERE id = ? AND role IN ('student', 'staff')", [id]
  );
  if (!found.length) throw new HttpError(404, 'Account not found.');
  const data = await readUser(req.body || {}, found[0].role, false);
  try {
    await pool.query('UPDATE users SET ? WHERE id = ?', [data, id]);
  } catch (error) {
    const message = duplicateMessage(error);
    if (message) throw new HttpError(409, message);
    throw error;
  }
  res.json({ message: 'Saved.' });
});

// How many queue records belong to this account? A student's own numbers, or the numbers a staff member served.
router.get('/users/:id/usage', async (req, res) => {
  const id = toId(req.params.id);
  const [found] = await pool.query("SELECT role FROM users WHERE id = ? AND role IN ('student', 'staff')", [id]);
  if (!found.length) throw new HttpError(404, 'Account not found.');
  const column = found[0].role === 'student' ? 'student_id' : 'served_by';
  const [[{ entries }]] = await pool.query(`SELECT COUNT(*) AS entries FROM queue_entries WHERE ${column} = ?`, [id]);
  res.json({ entries });
});

// Without ?withHistory=1 an account that is part of the queue history cannot be deleted.
// With it, a student's own queue records are deleted too. For a staff member, the records
// stay (they belong to the students), and only the "served by" link is cleared.
router.delete('/users/:id', async (req, res) => {
  const id = toId(req.params.id);
  const withHistory = req.query.withHistory === '1';
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [found] = await connection.query(
      "SELECT role FROM users WHERE id = ? AND role IN ('student', 'staff') FOR UPDATE", [id]
    );
    if (!found.length) throw new HttpError(404, 'Account not found.');
    if (withHistory) {
      if (found[0].role === 'student') {
        await connection.query('DELETE FROM queue_entries WHERE student_id = ?', [id]);
      } else {
        await connection.query('UPDATE queue_entries SET served_by = NULL WHERE served_by = ?', [id]);
      }
    }
    await connection.query('DELETE FROM users WHERE id = ?', [id]);
    await connection.commit();
    res.json({ message: 'Deleted.' });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new HttpError(409, 'This account is part of the queue history, so it cannot be deleted without its history.');
    }
    throw error;
  } finally {
    connection.release();
  }
});

export default router;
