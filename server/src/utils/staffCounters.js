import { pool } from '../config/db.js';

// The counters a staff member can work at. An empty list means "all counters".
export async function counterIdsFor(userId, db = pool) {
  const [rows] = await db.query(
    'SELECT counter_id FROM staff_counters WHERE user_id = ? ORDER BY counter_id', [userId]
  );
  return rows.map((row) => row.counter_id);
}
