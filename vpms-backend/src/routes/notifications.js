import { Router } from 'express';
import { query } from '../config/db.js';
import { asyncHandler, HttpError, requireFields } from '../utils/http.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { sendMail } from '../utils/mailer.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

const shape = (r) => ({ id: r.id, to: r.to_label, contractor: r.to_label, channel: r.channel, subject: r.subject, body: r.body, status: r.status, sent: r.sent_at });

router.get('/', asyncHandler(async (req, res) => {
  const scoped = req.user.roleKey === 'contractor';
  const { rows } = await query(`SELECT * FROM notifications ${scoped ? 'WHERE contractor_id = $1' : ''} ORDER BY sent_at DESC LIMIT 500`, scoped ? [req.user.contractorId] : []);
  res.json(rows.map(shape));
}));

/** Custom notification to one contractor or all: { contractorId | 'all', channel, subject, body } */
router.post('/', authorize('hrExecutive', 'hrAdmin', 'security'), asyncHandler(async (req, res) => {
  requireFields(req.body, ['subject', 'body']);
  const channel = ['Email', 'SMS', 'Email + SMS'].includes(req.body.channel) ? req.body.channel : 'Email';
  const targets = req.body.contractorId === 'all' || !req.body.contractorId
    ? (await query(`SELECT id, firm_name, email FROM contractors WHERE status='Active'`)).rows
    : (await query('SELECT id, firm_name, email FROM contractors WHERE id = $1', [req.body.contractorId])).rows;
  if (!targets.length) throw new HttpError(404, 'No matching contractor');

  const out = [];
  for (const t of targets) {
    // Email is real (if SMTP configured). SMS needs the SMS gateway - not wired, so those are marked Queued.
    const mailOk = channel.includes('Email') ? await sendMail({ to: t.email, subject: req.body.subject, text: req.body.body }) : true;
    const status = channel === 'SMS' || channel === 'Email + SMS' ? 'Queued' : mailOk ? 'Delivered' : 'Failed';
    const { rows } = await query(
      `INSERT INTO notifications (contractor_id, to_label, channel, subject, body, status, sent_by) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [t.id, t.firm_name, channel, req.body.subject, req.body.body, status, req.user.id]);
    out.push(shape(rows[0]));
  }
  audit(req, 'SEND_NOTIFICATION', 'notification', `${out.length} recipient(s)`);
  res.status(201).json(out);
}));

export default router;
