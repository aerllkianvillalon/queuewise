// Admin CRUD: counters, service types and user accounts (students and staff)
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool, withTransaction } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, toId, toNewPassword, toStudentNumber, toText, toUsername } from '../utils/validate.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

// Adds list, create, update and delete routes for one table.
// Table and column names come only from this file. User values use ? placeholders.
// inUseMessage(id) explains why a record cannot be deleted while other records use it.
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
    const id = toId(req.params.id);
    let result;
    try {
      [result] = await pool.query(`DELETE FROM ${table} WHERE id = ? AND ${where}`, [id]);
    } catch (error) {
      if (inUseMessage && error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new HttpError(409, await inUseMessage(id));
      }
      throw error;
    }
    if (!result.affectedRows) throw new HttpError(404, 'Record not found.');
    res.json({ message: 'Deleted.' });
  });
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const toFlag = (value) => (String(value) === '0' || value === false ? 0 : 1);

addCrud('/counters', {
  table: 'counters',
  select: 'id, name, prefix, is_active',
  read: (body) => {
    const prefix = toText(body.prefix, 'Prefix', 1).toUpperCase();
    if (!/^[A-Z]$/.test(prefix)) throw new HttpError(400, 'Prefix must be one letter.');
    return { name: toText(body.name, 'Name', 50), prefix, is_active: toFlag(body.is_active) };
  },
  // A counter is held by its services and by the staff assigned to it.
  inUseMessage: async (id) => {
    const [[{ services }]] = await pool.query('SELECT COUNT(*) AS services FROM service_types WHERE counter_id = ?', [id]);
    const [[{ staff }]] = await pool.query('SELECT COUNT(*) AS staff FROM staff_counters WHERE counter_id = ?', [id]);
    const parts = [];
    if (services) parts.push(plural(services, 'service'));
    if (staff) parts.push(`${plural(staff, 'staff account')} assigned`);
    return `This counter still has ${parts.join(' and ') || 'records'} using it. Delete or reassign them first, or set the counter to Inactive.`;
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
  // A service is held by the queue records taken for it.
  inUseMessage: () => 'This service has queue history, so it cannot be deleted. Set it to Inactive to stop new numbers instead.',
});

// User accounts: students and staff. Admin accounts are not listed here.
const accountRoles = ['student', 'staff'];

// Checks the form for one account type. Role-only columns are cleared for the other type.
// An empty list means "all counters".
function readCounterIds(value) {
  if (value === undefined || value === null || value === '') return [];
  if (!Array.isArray(value)) throw new HttpError(400, 'Choose counters from the list.');
  return [...new Set(value.map((id) => toId(id, 'counter')))];
}

// Replaces the counters of one staff member (no rows = all counters).
async function saveCounters(db, userId, counterIds) {
  await db.query('DELETE FROM staff_counters WHERE user_id = ?', [userId]);
  if (counterIds.length) {
    await db.query('INSERT INTO staff_counters (user_id, counter_id) VALUES ?',
      [counterIds.map((counterId) => [userId, counterId])]);
  }
}

async function readUser(body, role, isNew) {
  let counterIds = [];
  const data = {
    username: toUsername(body.username),
    full_name: toText(body.full_name, 'Full name', 100),
    is_active: toFlag(body.is_active),
  };
  if (role === 'student') {
    data.student_number = toStudentNumber(body.student_number);
    data.course = toText(body.course, 'Course', 50);
    data.section = toText(body.section, 'Section', 20);
  } else {
    counterIds = readCounterIds(body.counter_ids);
    data.student_number = null;
    data.course = null;
    data.section = null;
  }
  // On edit, a blank password means "keep the old one".
  if (isNew || body.password) {
    data.password_hash = await bcrypt.hash(toNewPassword(body.password), 10);
  }
  return { data, counterIds };
}

function duplicateMessage(error) {
  if (error.code !== 'ER_DUP_ENTRY') return null;
  return error.message.includes('uq_student_number')
    ? 'That student number already has an account.'
    : 'That username is already taken.';
}

// Turns a database error into a message the admin can act on.
function friendlyUserError(error) {
  const message = duplicateMessage(error);
  if (message) return new HttpError(409, message);
  if (error.code === 'ER_NO_REFERENCED_ROW_2') return new HttpError(400, 'One of the chosen counters no longer exists.');
  return error;
}

router.get('/users', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, username, full_name, role, course, section, student_number, is_active
       FROM users WHERE role IN ('student', 'staff') ORDER BY id`
  );
  const [links] = await pool.query('SELECT user_id, counter_id FROM staff_counters ORDER BY counter_id');
  // counter_ids is empty for "all counters" (and for students).
  res.json(rows.map((row) => ({
    ...row,
    counter_ids: links.filter((link) => link.user_id === row.id).map((link) => link.counter_id),
  })));
});

router.post('/users', async (req, res) => {
  const role = req.body?.role;
  if (!accountRoles.includes(role)) throw new HttpError(400, 'Choose an account type.');
  const { data, counterIds } = await readUser(req.body, role, true);
  try {
    const id = await withTransaction(async (db) => {
      const [result] = await db.query('INSERT INTO users SET ?', [{ ...data, role }]);
      if (counterIds.length) await saveCounters(db, result.insertId, counterIds);
      return result.insertId;
    });
    res.status(201).json({ id });
  } catch (error) {
    throw friendlyUserError(error);
  }
});

// The account type cannot be changed, so the stored role decides which fields apply.
router.put('/users/:id', async (req, res) => {
  const id = toId(req.params.id);
  const [found] = await pool.query(
    "SELECT role FROM users WHERE id = ? AND role IN ('student', 'staff')", [id]
  );
  if (!found.length) throw new HttpError(404, 'Account not found.');
  const { data, counterIds } = await readUser(req.body || {}, found[0].role, false);
  try {
    await withTransaction(async (db) => {
      await db.query('UPDATE users SET ? WHERE id = ?', [data, id]);
      if (found[0].role === 'staff') await saveCounters(db, id, counterIds);
    });
  } catch (error) {
    throw friendlyUserError(error);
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
