import '../config/env.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/db.js';

const sql = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../sql/schema.sql'), 'utf8');
try {
  await pool.query(sql);
  console.log('Schema applied successfully.');
} catch (e) {
  console.error('Migration failed:', e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
