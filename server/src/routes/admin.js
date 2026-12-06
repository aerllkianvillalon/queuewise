// Admin CRUD: counters, service types and staff accounts
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, toId, toNewPassword, toText, toUsername } from '../utils/validate.js';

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

addCrud('/staff', {
  table: 'users',
  // counter_id 0 means "all counters" in the form.
  select: 'id, username, full_name, COALESCE(counter_id, 0) AS counter_id, is_active',
  where: "role = 'staff'",
  fixed: { role: 'staff' },
  // Staff accounts have no "inactive" setting, so give a message that fits them.
  inUseMessage: 'This staff member is part of the queue history, so the account cannot be deleted. To stop it from logging in, edit it and set Status to Blocked.',
  read: async (body, isNew) => {
    const data = {
      username: toUsername(body.username),
      full_name: toText(body.full_name, 'Full name', 100),
      counter_id: String(body.counter_id) === '0' ? null : toId(body.counter_id, 'counter'),
      is_active: toFlag(body.is_active),
    };
    // On edit, a blank password means "keep the old one".
    if (isNew || body.password) {
      data.password_hash = await bcrypt.hash(toNewPassword(body.password), 10);
    }
    return data;
  },
});

export default router;
