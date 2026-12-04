// Shared queue helpers.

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
