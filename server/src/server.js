import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { pool } from './config/db.js';
import { errorHandler } from './middleware/errors.js';
import auth from './routes/auth.js';
import options from './routes/options.js';
import queue from './routes/queue.js';
import staff from './routes/staff.js';
import admin from './routes/admin.js';
import history from './routes/history.js';
import reports from './routes/reports.js';

// Anyone who knows or guesses this secret can fake a login, even as admin.
const secret = process.env.JWT_SECRET || '';
if (secret.length < 32 || secret.startsWith('replace_')) {
  console.error('Set JWT_SECRET in server/.env to a random text of 32 or more characters. To make one, run:');
  console.error(`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`);
  process.exit(1);
}

const app = express();
// On Vercel the request passes through a proxy. This keeps req.ip the visitor's address.
if (process.env.VERCEL) app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok', database: 'connected' });
});

app.use('/api/auth', auth);
app.use('/api/options', options);
app.use('/api/queue', queue);
app.use('/api/staff', staff);
app.use('/api/admin', admin);
app.use('/api/history', history);
app.use('/api/reports', reports);

app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use(errorHandler);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));

export default app; // used by Vercel
