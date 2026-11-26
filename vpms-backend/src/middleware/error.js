export const notFound = (_req, res) => res.status(404).json({ message: 'Route not found' });

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  // Postgres error codes
  if (err.code === '23505') return res.status(409).json({ message: 'A record with these details already exists' });
  if (err.code === '23503') return res.status(400).json({ message: 'Referenced record does not exist' });
  if (err.code === '23514' || err.code === '22P02' || err.code === '22007')
    return res.status(400).json({ message: 'Invalid value supplied' });
  if (err.name === 'MulterError') return res.status(400).json({ message: err.message });

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Internal server error' : err.message });
}
