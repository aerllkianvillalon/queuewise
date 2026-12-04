import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// Dropdown choices for any logged-in user.
router.get('/', async (req, res) => {
  const [counters] = await pool.query(
    'SELECT id, name, prefix, is_active FROM counters ORDER BY name'
  );
  const [services] = await pool.query(
    'SELECT id, counter_id, name, is_active FROM service_types ORDER BY name'
  );
  res.json({ counters, services });
});

export default router;
