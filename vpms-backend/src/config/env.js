// Loads .env from the PROJECT ROOT (not the shell's current folder) and validates it
// before anything else runs. Import this first in every entry point.
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const envPath = path.join(root, '.env');

if (!fs.existsSync(envPath)) {
  const hint = fs.existsSync(envPath + '.txt') ? '\nFound ".env.txt" - rename it to ".env" (Windows hides extensions).' : '';
  console.error(`\n[config] .env file not found at:\n  ${envPath}${hint}\n\nFix: run   npm run setup   (creates .env with secure random secrets), then set DB_PASSWORD in it.\n`);
  process.exit(1);
}
dotenv.config({ path: envPath });

const problems = [];
const need = (k) => { if (!process.env[k] || !String(process.env[k]).trim()) problems.push(`${k} is empty`); };
['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'JWT_SECRET', 'DATA_ENC_KEY', 'ARS_API_KEY'].forEach(need);

if (process.env.DATA_ENC_KEY && !/^[0-9a-fA-F]{64}$/.test(process.env.DATA_ENC_KEY)) problems.push('DATA_ENC_KEY must be exactly 64 hex characters');
if (/^0+$/.test(process.env.DATA_ENC_KEY || '')) problems.push('DATA_ENC_KEY is still the all-zero placeholder');
if ((process.env.JWT_SECRET || '').startsWith('change_me')) problems.push('JWT_SECRET is still the placeholder value');
if ((process.env.ARS_API_KEY || '').startsWith('change_me')) problems.push('ARS_API_KEY is still the placeholder value');

if (problems.length) {
  console.error(`\n[config] Problems in ${envPath}:\n${problems.map((p) => '  - ' + p).join('\n')}\n\nFix: run   npm run setup   to generate the secrets, and put your PostgreSQL password in DB_PASSWORD.\n`);
  process.exit(1);
}
