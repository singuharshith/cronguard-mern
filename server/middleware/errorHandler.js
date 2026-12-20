function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier.' });
  }
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors)
      .map((item) => item.message)
      .join(' ');
    return res.status(400).json({ error: message || 'Validation failed.' });
  }

  const suppliedStatus = error.statusCode || error.status;
  const statusCode = Number.isInteger(suppliedStatus) ? suppliedStatus : 500;
  if (statusCode >= 500) {
    console.error(error);
  }
  const message = statusCode >= 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error.'
    : error.message || 'Internal server error.';
  return res.status(statusCode).json({ error: message });
}

module.exports = errorHandler;

