// Admin CRUD: counters and service types
import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, toId, toText } from '../utils/validate.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

// Adds list, create, update and delete routes for one table.
// Table and column names come only from this file. User values use ? placeholders.
function addCrud(path, { table, select, read }) {
  router.get(path, async (req, res) => {
    const [rows] = await pool.query(`SELECT ${select} FROM ${table} ORDER BY id`);
    res.json(rows);
  });

  router.post(path, async (req, res) => {
    const data = read(req.body || {});
    const [result] = await pool.query(`INSERT INTO ${table} SET ?`, [data]);
    res.status(201).json({ id: result.insertId });
  });

  router.put(`${path}/:id`, async (req, res) => {
    const data = read(req.body || {});
    const [result] = await pool.query(
      `UPDATE ${table} SET ? WHERE id = ?`,
      [data, toId(req.params.id)]
    );
    if (!result.affectedRows) throw new HttpError(404, 'Record not found.');
    res.json({ message: 'Saved.' });
  });

  router.delete(`${path}/:id`, async (req, res) => {
    const [result] = await pool.query(`DELETE FROM ${table} WHERE id = ?`, [toId(req.params.id)]);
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

export default router;
