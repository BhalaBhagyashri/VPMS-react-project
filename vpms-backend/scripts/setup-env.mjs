// Creates .env from .env.example with freshly generated secrets.
//   npm run setup                       -> then edit DB_PASSWORD in .env
//   npm run setup -- --db-password=xyz  -> sets DB_PASSWORD too
//   npm run setup -- --force            -> overwrite an existing .env
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const target = path.join(root, '.env');
const args = process.argv.slice(2);
const force = args.includes('--force');
const dbPw = (args.find((a) => a.startsWith('--db-password=')) || '').split('=').slice(1).join('=');

if (fs.existsSync(target) && !force) {
  console.log(`.env already exists at ${target}\nUse "npm run setup -- --force" to overwrite it.`);
  process.exit(0);
}

let env = fs.readFileSync(path.join(root, '.env.example'), 'utf8');
const set = (key, value) => { env = env.replace(new RegExp(`^${key}=.*$`, 'm'), () => `${key}=${value}`); };
set('JWT_SECRET', crypto.randomBytes(48).toString('hex'));
set('DATA_ENC_KEY', crypto.randomBytes(32).toString('hex'));
set('ARS_API_KEY', crypto.randomBytes(24).toString('hex'));
if (dbPw) set('DB_PASSWORD', dbPw);

fs.writeFileSync(target, env);
console.log(`Created ${target}`);
console.log(dbPw ? 'DB_PASSWORD set.' : 'NEXT: open .env and set DB_PASSWORD to your PostgreSQL (pgAdmin) password.');
console.log('Keep DATA_ENC_KEY backed up - it encrypts Aadhaar numbers.');
