import { query } from '../config/db.js';

export function audit(req, action, entity, entityId) {
  // fire-and-forget; auditing must never break a request
  query(
    'INSERT INTO audit_log (user_id, role_key, action, entity, entity_id, ip) VALUES ($1,$2,$3,$4,$5,$6)',
    [req.user?.id ?? null, req.user?.roleKey ?? null, action, entity ?? null, entityId != null ? String(entityId) : null, req.ip]
  ).catch((e) => console.error('[audit]', e.message));
}
