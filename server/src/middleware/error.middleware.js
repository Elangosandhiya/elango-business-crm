/**
 * Error-handling middleware.
 * Catches errors forwarded with next(err) and sends a consistent JSON response.
 */
const errorHandler = (err, _req, res, _next) => {
  const status = err.status || 500;
  const message =
    process.env.NODE_ENV === 'production' && status === 500
      ? 'Internal server error'
      : err.message || 'Something went wrong';

  console.error(`[${status}]`, message);

  res.status(status).json({ error: message });
};

module.exports = errorHandler;
