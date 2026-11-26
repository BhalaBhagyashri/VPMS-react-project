import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import path from 'node:path';
import rateLimit from 'express-rate-limit';
import 'dotenv/config';

import { query } from './config/db.js';
import { authenticate } from './middleware/auth.js';
import { UPLOAD_DIR } from './middleware/upload.js';
import { notFound, errorHandler } from './middleware/error.js';
import { asyncHandler, HttpError } from './utils/http.js';

import auth from './routes/auth.js';
import execLogins from './routes/execLogins.js';
import purchaseOrders from './routes/purchaseOrders.js';
import workers from './routes/workers.js';
import passApplications from './routes/passApplications.js';
import passes from './routes/passes.js';
import attendance from './routes/attendance.js';
import contractorDocs from './routes/contractorDocs.js';
import safety from './routes/safety.js';
import notifications from './routes/notifications.js';
import security from './routes/security.js';
import dashboard from './routes/dashboard.js';

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','), credentials: false }));
app.use(express.json({ limit: '2mb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Brute-force protection on sign-in endpoints
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { message: 'Too many attempts. Try again later.' } }));
app.use('/api/auth/verify-otp', rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { message: 'Too many attempts. Try again later.' } }));
app.use('/api', rateLimit({ windowMs: 60 * 1000, max: 600 }));

app.get('/api/health', asyncHandler(async (_req, res) => {
  await query('SELECT 1');
  res.json({ status: 'ok', time: new Date().toISOString() });
}));

app.use('/api/auth', auth);
app.use('/api/exec-logins', execLogins);
app.use('/api/purchase-orders', purchaseOrders);
app.use('/api/workers', workers);
app.use('/api/pass-applications', passApplications);
app.use('/api/passes', passes);
app.use('/api/attendance', attendance);
app.use('/api/contractor', contractorDocs);
app.use('/api/safety', safety);
app.use('/api/notifications', notifications);
app.use('/api/security', security);
app.use('/api/dashboard', dashboard);

/**
 * Authenticated file download. Contractors may only open files that belong to their own firm;
 * internal roles (commercial/dept/safety/hr/security) may open any.
 */
app.get('/api/files/:name', authenticate, asyncHandler(async (req, res) => {
  const name = path.basename(req.params.name);
  if (req.user.roleKey === 'contractor') {
    const { rows } = await query(
      `SELECT 1 FROM worker_documents d JOIN workers w ON w.id = d.worker_id WHERE d.file_path = $1 AND w.contractor_id = $2
       UNION ALL SELECT 1 FROM contractor_documents WHERE file_path = $1 AND contractor_id = $2
       UNION ALL SELECT 1 FROM compliance_submissions WHERE file_path = $1 AND contractor_id = $2
       UNION ALL SELECT 1 FROM training_records t JOIN workers w ON w.id = t.worker_id WHERE t.document_path = $1 AND w.contractor_id = $2
       UNION ALL SELECT 1 FROM purchase_orders WHERE document_path = $1 AND contractor_id = $2
       LIMIT 1`, [name, req.user.contractorId]);
    if (!rows.length) throw new HttpError(404, 'File not found');
  }
  res.sendFile(path.join(UPLOAD_DIR, name), (err) => {
    if (err && !res.headersSent) res.status(404).json({ message: 'File not found' });
  });
}));

app.use(notFound);
app.use(errorHandler);

export default app;
