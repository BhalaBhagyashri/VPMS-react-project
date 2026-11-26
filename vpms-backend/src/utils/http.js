export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const emptyToNull = (v) => (v === '' || v === undefined ? null : v);
export const toBool = (v) => (v === true || v === 'true' || v === '1' ? true : v === false || v === 'false' || v === '0' ? false : null);
export const toInt = (v) => (v === '' || v === undefined || v === null ? null : Number.parseInt(v, 10));
export const toNum = (v) => (v === '' || v === undefined || v === null ? null : Number(v));

export function requireFields(body, fields) {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === null || String(body[f]).trim() === '');
  if (missing.length) throw new HttpError(400, `Missing required field(s): ${missing.join(', ')}`);
}
