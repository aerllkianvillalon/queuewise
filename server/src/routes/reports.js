import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, toDate } from '../utils/validate.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

// Optional ?from=YYYY-MM-DD&to=YYYY-MM-DD. Without them, all records are used.
router.get('/summary', async (req, res) => {
  const conditions = [];
  const values = [];
  const from = req.query.from ? toDate(req.query.from) : null;
  const to = req.query.to ? toDate(req.query.to) : null;
  if (from && to && from > to) throw new HttpError(400, 'The start date is after the end date.');
  if (from) {
    conditions.push('q.queue_date >= ?');
    values.push(from);
  }
  if (to) {
    conditions.push('q.queue_date <= ?');
    values.push(to);
  }
  const dateFilter = conditions.map((c) => ` AND ${c}`).join('');

  const [busiestHours] = await pool.query(
    `SELECT HOUR(q.created_at) AS hour, COUNT(*) AS total
       FROM queue_entries q WHERE 1 = 1${dateFilter}
      GROUP BY HOUR(q.created_at) ORDER BY hour`,
    values
  );
  // The date filter is in ON, so counters with no records in the range still appear.
  const [averageWaits] = await pool.query(
    `SELECT c.name,
            ROUND(AVG(TIMESTAMPDIFF(SECOND, q.created_at, q.called_at)) / 60, 1) AS avg_wait_minutes
       FROM counters c
       LEFT JOIN queue_entries q
         ON q.counter_id = c.id AND q.status = 'served'${dateFilter}
      GROUP BY c.id, c.name ORDER BY c.name`,
    values
  );
  res.json({ busiestHours, averageWaits });
});

export default router;
