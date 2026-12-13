import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, toDate, toId } from '../utils/validate.js';
import { closeOldEntries } from '../utils/queue.js';

const router = Router();
router.use(requireAuth, requireRole('staff', 'admin'));

const statuses = ['waiting', 'serving', 'served', 'skipped', 'cancelled'];

// The table shows this many records per page. The client page size must match.
const PAGE_SIZE = 10;

// Runs the history query with the chosen filters (and the user's own limit). paging is { page }, or left out for every record.
async function findHistory({ counterId, date, status }, user, paging) {
  const where = [];
  const values = [];

  // Staff see every record of the counters they are assigned to (their own and their colleagues',
  // cancelled numbers included), and nothing from other counters. No assigned counters = all counters.
  const mine = user.role === 'staff' ? user.counter_ids : [];
  if (mine.length) {
    if (counterId && !mine.includes(toId(counterId, 'counter'))) {
      throw new HttpError(403, 'You can only see the history of your own counters.');
    }
    if (!counterId) {
      where.push('q.counter_id IN (?)');
      values.push(mine);
    }
  }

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

  const filter = where.length ? `WHERE ${where.join(' AND ')}` : '';
  if (!paging) return { rows: await selectRows(filter, values) };

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM queue_entries q ${filter}`, values);
  // A page past the end (records were deleted meanwhile) falls back to the last page.
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(paging.page, pages);
  return { rows: await selectRows(filter, values, [PAGE_SIZE, (page - 1) * PAGE_SIZE]), total, page };
}

async function selectRows(filter, values, paging) {
  const [rows] = await pool.query(
    `SELECT q.id, q.queue_date, q.ticket_code AS code,
            q.counter_name, q.service_name, u.full_name AS student_name,
            u.student_number, u.course, u.section, q.status,
            q.created_at, q.called_at, q.served_at, st.full_name AS served_by_name
       FROM queue_entries q
       JOIN users u ON u.id = q.student_id
       LEFT JOIN users st ON st.id = q.served_by
      ${filter}
      ORDER BY q.created_at DESC, q.id DESC
      ${paging ? 'LIMIT ? OFFSET ?' : ''}`,
    paging ? [...values, ...paging] : values
  );
  return rows;
}

// The table on screen: one page of 10, newest first, with the total for the page numbers.
router.get('/', async (req, res) => {
  res.json(await findHistory(req.query, req.user, { page: Math.max(1, parseInt(req.query.page, 10) || 1) }));
});

// The CSV download: every matching record.
router.get('/export', async (req, res) => {
  res.json((await findHistory(req.query, req.user)).rows);
});

export default router;
