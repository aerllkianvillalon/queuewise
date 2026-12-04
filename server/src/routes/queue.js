// Student queue routes
import { Router } from 'express';
import { pool, withTransaction } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, toId } from '../utils/validate.js';
import { closeOldEntries } from '../utils/queue.js';

const router = Router();
router.use(requireAuth);

// Take a queue number.
router.post('/', requireRole('student'), async (req, res) => {
  const serviceId = toId(req.body?.serviceTypeId, 'service type');
  await closeOldEntries(pool, 'student_id', req.user.id);

  const ticket = await withTransaction(async (db) => {
    // FOR UPDATE locks this counter, so two students wait in line for the next number.
    // It must stay the first query in the transaction.
    const [services] = await db.query(
      `SELECT s.counter_id, s.name AS service_name, c.prefix, c.name AS counter_name
         FROM service_types s
         JOIN counters c ON c.id = s.counter_id
        WHERE s.id = ? AND s.is_active AND c.is_active
        FOR UPDATE`,
      [serviceId]
    );
    if (!services.length) throw new HttpError(400, 'That service is not available.');
    const {
      counter_id: counterId, prefix, counter_name: counterName, service_name: serviceName,
    } = services[0];

    const [active] = await db.query(
      `SELECT id FROM queue_entries
        WHERE student_id = ? AND status IN ('waiting','serving')`,
      [req.user.id]
    );
    if (active.length) throw new HttpError(409, 'You already have an active queue number.');

    const [[{ nextNumber }]] = await db.query(
      `SELECT COALESCE(MAX(queue_number), 0) + 1 AS nextNumber FROM queue_entries
        WHERE counter_id = ? AND queue_date = CURDATE()`,
      [counterId]
    );
    const code = `${prefix}-${nextNumber}`;
    const [result] = await db.query(
      `INSERT INTO queue_entries
         (student_id, counter_id, service_type_id, queue_date, queue_number,
          ticket_code, counter_name, service_name)
       VALUES (?, ?, ?, CURDATE(), ?, ?, ?, ?)`,
      [req.user.id, counterId, serviceId, nextNumber, code, counterName, serviceName]
    );
    return { id: result.insertId, code };
  });

  res.status(201).json(ticket);
});

// My active number today, with my position in line.
router.get('/mine', requireRole('student'), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT q.id, q.counter_id, q.queue_number, q.status,
            q.ticket_code AS code, q.counter_name, q.service_name
       FROM queue_entries q
      WHERE q.student_id = ? AND q.queue_date = CURDATE()
        AND q.status IN ('waiting','serving')`,
    [req.user.id]
  );
  if (!rows.length) return res.json({ entry: null });

  const entry = rows[0];
  let peopleAhead = 0;
  if (entry.status === 'waiting') {
    const [[row]] = await pool.query(
      `SELECT COUNT(*) AS ahead FROM queue_entries
        WHERE counter_id = ? AND queue_date = CURDATE()
          AND (status = 'serving' OR (status = 'waiting' AND queue_number < ?))`,
      [entry.counter_id, entry.queue_number]
    );
    peopleAhead = row.ahead;
  }
  const [serving] = await pool.query(
    `SELECT ticket_code AS code FROM queue_entries
      WHERE counter_id = ? AND queue_date = CURDATE() AND status = 'serving'`,
    [entry.counter_id]
  );
  res.json({
    entry: {
      nowServing: serving[0]?.code ?? null,
      ...entry,
      peopleAhead,
      position: entry.status === 'waiting' ? peopleAhead + 1 : 0,
    },
  });
});

export default router;
