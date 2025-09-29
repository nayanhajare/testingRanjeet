export function notFound(_req, res) {
  res.status(404).json({ message: 'Not Found' });
}

export function errorHandler(err, _req, res) {
  const status = err.status || 500;
  const message = err.message || 'Server Error';
  res.status(status).json({ message });
}
