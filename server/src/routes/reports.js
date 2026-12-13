import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, toDate, toId } from '../utils/validate.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

// Optional ?from=YYYY-MM-DD&to=YYYY-MM-DD&counterId=N. Without them, all records are used.
// With a counterId, the numbers are for that counter only and the wait chart is per service.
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
  const counterId = req.query.counterId ? toId(req.query.counterId, 'counter') : null;

  const [busiestHours] = await pool.query(
    `SELECT HOUR(q.created_at) AS hour, COUNT(*) AS total
       FROM queue_entries q WHERE 1 = 1${dateFilter}${counterId ? ' AND q.counter_id = ?' : ''}
      GROUP BY HOUR(q.created_at) ORDER BY hour`,
    counterId ? [...values, counterId] : values
  );

  let averageWaits;
  if (counterId) {
    // One bar per service of this counter. Services with no records in the range still appear.
    [averageWaits] = await pool.query(
      `SELECT s.name,
              ROUND(AVG(TIMESTAMPDIFF(SECOND, q.created_at, q.called_at)) / 60, 1) AS avg_wait_minutes,
              ROUND(AVG(TIMESTAMPDIFF(SECOND, q.called_at, q.served_at)) / 60, 1) AS avg_service_minutes
         FROM service_types s
         LEFT JOIN queue_entries q
           ON q.service_type_id = s.id AND q.status = 'served'${dateFilter}
        WHERE s.counter_id = ?
        GROUP BY s.id, s.name ORDER BY s.name`,
      [...values, counterId]
    );
  } else {
    // The date filter is in ON, so counters with no records in the range still appear.
    [averageWaits] = await pool.query(
      `SELECT c.name,
              ROUND(AVG(TIMESTAMPDIFF(SECOND, q.created_at, q.called_at)) / 60, 1) AS avg_wait_minutes,
              ROUND(AVG(TIMESTAMPDIFF(SECOND, q.called_at, q.served_at)) / 60, 1) AS avg_service_minutes
         FROM counters c
         LEFT JOIN queue_entries q
           ON q.counter_id = c.id AND q.status = 'served'${dateFilter}
        GROUP BY c.id, c.name ORDER BY c.name`,
      values
    );
  }
  res.json({ busiestHours, averageWaits });
});

export default router;
