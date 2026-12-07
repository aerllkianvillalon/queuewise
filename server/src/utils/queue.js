// Shared queue helpers.

// A "service" longer than this almost always means Mark served was forgotten,
// so it is left out of the average.
const MAX_SERVICE_MINUTES = 60;

// Estimate = average service time at this counter x people ahead.
// Returns null when the counter has no served history yet.
export function estimateMinutes(averageMinutes, peopleAhead) {
  if (peopleAhead === 0) return 0;
  if (averageMinutes === null) return null;
  return Math.ceil(averageMinutes * peopleAhead);
}

export async function averageServiceMinutes(db, counterId) {
  const [rows] = await db.query(
    `SELECT AVG(TIMESTAMPDIFF(SECOND, called_at, served_at)) / 60 AS minutes
       FROM queue_entries
      WHERE counter_id = ? AND status = 'served'
        AND TIMESTAMPDIFF(SECOND, called_at, served_at) <= ?
      GROUP BY counter_id`,
    [counterId, MAX_SERVICE_MINUTES * 60]
  );
  return rows.length ? Number(rows[0].minutes) : null;
}

// A number is only valid on the day it was taken.
// column is 'student_id' or 'counter_id' (set by our code, never by the user).
// Leave column out to close every old entry.
export async function closeOldEntries(db, column, id) {
  await db.query(
    `UPDATE queue_entries SET status = 'skipped'
      WHERE status IN ('waiting','serving') AND queue_date < CURDATE()
      ${column ? `AND ${column} = ?` : ''}`,
    column ? [id] : []
  );
}
