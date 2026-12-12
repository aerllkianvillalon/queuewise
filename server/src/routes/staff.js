import { Router } from 'express';
import { pool, withTransaction } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, toId } from '../utils/validate.js';
import { closeOldEntries } from '../utils/queue.js';

const router = Router();
router.use(requireAuth, requireRole('staff'));

// Staff with assigned counters can only work at those counters (no assigned counters = all).
function checkCounter(user, counterId) {
  if (user.counter_ids.length && !user.counter_ids.includes(counterId)) {
    throw new HttpError(403, 'You are not assigned to this counter.');
  }
}

// Today's active queue for one counter (the one being served comes first).
router.get('/counters/:counterId/queue', async (req, res) => {
  const counterId = toId(req.params.counterId, 'counter');
  checkCounter(req.user, counterId);
  const [rows] = await pool.query(
    `SELECT q.id, q.ticket_code AS code, q.status, q.created_at,
            u.full_name AS student_name, u.student_number, u.course, u.section, q.service_name
       FROM queue_entries q
       JOIN users u ON u.id = q.student_id
      WHERE q.counter_id = ? AND q.queue_date = CURDATE()
        AND q.status IN ('waiting','serving')
      ORDER BY q.status = 'serving' DESC, q.queue_number`,
    [counterId]
  );
  res.json(rows);
});

router.post('/counters/:counterId/call-next', async (req, res) => {
  const counterId = toId(req.params.counterId, 'counter');
  checkCounter(req.user, counterId);
  await closeOldEntries(pool, 'counter_id', counterId);

  const id = await withTransaction(async (db) => {
    // Lock the counter so two staff members cannot call at the same moment.
    const [counter] = await db.query('SELECT id FROM counters WHERE id = ? FOR UPDATE', [counterId]);
    if (!counter.length) throw new HttpError(404, 'Counter not found.');

    const [serving] = await db.query(
      "SELECT id FROM queue_entries WHERE counter_id = ? AND status = 'serving'",
      [counterId]
    );
    if (serving.length) throw new HttpError(409, 'Finish the current student first.');

    const [next] = await db.query(
      `SELECT id FROM queue_entries
        WHERE counter_id = ? AND queue_date = CURDATE() AND status = 'waiting'
        ORDER BY queue_number LIMIT 1 FOR UPDATE`,
      [counterId]
    );
    if (!next.length) throw new HttpError(404, 'No one is waiting.');

    await db.query(
      "UPDATE queue_entries SET status = 'serving', called_at = NOW(), served_by = ? WHERE id = ?",
      [req.user.id, next[0].id]
    );
    return next[0].id;
  });

  res.json({ id });
});

// Finish the student being served: served or skipped.
router.patch('/entries/:id', async (req, res) => {
  const id = toId(req.params.id);
  const status = req.body?.status;
  if (!['served', 'skipped'].includes(status)) {
    throw new HttpError(400, 'Status must be served or skipped.');
  }
  const [entries] = await pool.query('SELECT counter_id FROM queue_entries WHERE id = ?', [id]);
  if (entries.length) checkCounter(req.user, entries[0].counter_id);
  const [result] = await pool.query(
    `UPDATE queue_entries
        SET status = ?, served_at = IF(? = 'served', NOW(), NULL), served_by = ?
      WHERE id = ? AND status = 'serving' AND queue_date = CURDATE()`,
    [status, status, req.user.id, id]
  );
  if (!result.affectedRows) throw new HttpError(409, 'This entry is not being served.');
  res.json({ id, status });
});

export default router;
