import crypto from 'node:crypto';
import 'dotenv/config';

const key = Buffer.from(process.env.DATA_ENC_KEY || '', 'hex');
if (key.length !== 32) {
  console.warn('[crypto] DATA_ENC_KEY must be 64 hex chars (32 bytes). Aadhaar encryption will fail until set.');
}

/** AES-256-GCM. Output format: iv.tag.ciphertext (all base64). */
export function encrypt(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), enc].map((b) => b.toString('base64')).join('.');
}

export function decrypt(payload) {
  const [iv, tag, enc] = payload.split('.').map((p) => Buffer.from(p, 'base64'));
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
}

export const randomPassword = () => crypto.randomBytes(9).toString('base64url') + '#1';
export const randomOtp = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
