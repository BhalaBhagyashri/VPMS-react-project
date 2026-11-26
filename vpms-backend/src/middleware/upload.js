import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { HttpError } from '../utils/http.js';

export const UPLOAD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const EXT = { 'application/pdf': '.pdf', 'image/jpeg': '.jpg', 'image/png': '.png' };

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    // random server-side name: original filename is never used on disk (path traversal safe)
    filename: (_req, file, cb) => cb(null, crypto.randomUUID() + (EXT[file.mimetype] || '')),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 12 },
  fileFilter: (_req, file, cb) =>
    ALLOWED.has(file.mimetype) ? cb(null, true) : cb(new HttpError(400, 'Only PDF, JPG or PNG files up to 5 MB are allowed')),
});
