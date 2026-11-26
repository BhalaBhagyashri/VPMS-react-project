import './config/env.js';
import 'dotenv/config';
import app from './app.js';
import { pool } from './config/db.js';

const PORT = Number(process.env.PORT || 5000);

try {
  await pool.query('SELECT 1');
  console.log('PostgreSQL connected');
} catch (e) {
  console.error('Cannot connect to PostgreSQL. Check DB_* values in .env :', e.message);
  process.exit(1);
}

const server = app.listen(PORT, () => console.log(`VPMS API running on http://localhost:${PORT}/api`));

const shutdown = () => server.close(() => pool.end().then(() => process.exit(0)));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
