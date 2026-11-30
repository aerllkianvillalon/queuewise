import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { pool } from './config/db.js';
import { errorHandler } from './middleware/errors.js';

const app = express();
// On Vercel the request passes through a proxy. This keeps req.ip the visitor's address.
if (process.env.VERCEL) app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok', database: 'connected' });
});

app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use(errorHandler);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));

export default app; // used by Vercel
