import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, toDate, toId } from '../utils/validate.js';
import { closeOldEntries } from '../utils/queue.js';

const router = Router();
router.use(requireAuth, requireRole('staff', 'admin'));

const statuses = ['waiting', 'serving', 'served', 'skipped', 'cancelled'];

// Runs the history query with the chosen filters. limit is set by our code only.
async function findHistory({ counterId, date, status }, limit) {
  const where = [];
  const values = [];

  if (counterId) {
    where.push('q.counter_id = ?');
    values.push(toId(counterId, 'counter'));
  }
  if (date) {
    where.push('q.queue_date = ?');
    values.push(toDate(date));
  }
  if (status) {
    if (!statuses.includes(status)) throw new HttpError(400, 'Invalid status.');
    where.push('q.status = ?');
    values.push(status);
  }

  // So that numbers from earlier days are not listed as still waiting.
  await closeOldEntries(pool);

  const [rows] = await pool.query(
    `SELECT q.id, q.queue_date, q.ticket_code AS code,
            q.counter_name, q.service_name, u.full_name AS student_name,
            u.student_number, u.course, u.section, q.status,
            q.created_at, q.called_at, q.served_at
       FROM queue_entries q
       JOIN users u ON u.id = q.student_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY q.created_at DESC, q.id DESC
      ${limit ? `LIMIT ${limit}` : ''}`,
    values
  );
  return rows;
}

// The table on screen: newest 200.
router.get('/', async (req, res) => {
  res.json(await findHistory(req.query, 200));
});

// The CSV download: every matching record.
router.get('/export', async (req, res) => {
  res.json(await findHistory(req.query));
});

export default router;
