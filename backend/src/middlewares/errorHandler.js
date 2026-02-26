/**
 * Error handling middleware and utilities
 */

/**
 * Centralized error response formatter
 */
export function formatErrorResponse(status, error, message = null) {
  return {
    status,
    error: error || 'Error',
    message: message || 'An unexpected error occurred',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Express error handling middleware
 * Must be registered LAST in middleware chain
 */
export function errorHandler(err, req, res, next) {
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  });

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json(
      formatErrorResponse(
        400,
        'File too large',
        'Maximum file size is 5MB'
      )
    );
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json(
      formatErrorResponse(
        400,
        'Too many files',
        'Maximum 1 file allowed per upload'
      )
    );
  }

  // Multer file validation errors
  if (err.name === 'MulterError' || err.message.includes('file')) {
    return res.status(400).json(
      formatErrorResponse(400, 'Upload error', err.message)
    );
  }

  // SQLite errors
  if (err.code === 'SQLITE_CONSTRAINT') {
    return res.status(409).json(
      formatErrorResponse(
        409,
        'Conflict',
        'This resource already exists or violates a constraint'
      )
    );
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    return res.status(422).json(
      formatErrorResponse(422, 'Validation error', err.message)
    );
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json(
      formatErrorResponse(401, 'Invalid token', 'Token verification failed')
    );
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json(
      formatErrorResponse(401, 'Token expired', 'Please log in again')
    );
  }

  // Default error response
  const status = err.status || 500;
  const errorName = err.name || 'InternalServerError';
  res.status(status).json(
    formatErrorResponse(status, errorName, err.message)
  );
}

/**
 * 404 Not Found middleware
 */
export function notFoundHandler(req, res) {
  res.status(404).json(
    formatErrorResponse(
      404,
      'Not found',
      `Route ${req.originalUrl} not found`
    )
  );
}

/**
 * Async route wrapper to catch errors
 * Usage: router.post('/', asyncHandler(async (req, res) => { ... }))
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Custom AppError class
 */
export class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
    this.name = 'AppError';
  }
}

/**
 * Create validation error with field details
 */
export class ValidationError extends AppError {
  constructor(message, fields = {}) {
    super(message, 422);
    this.name = 'ValidationError';
    this.fields = fields;
  }
}

export default {
  formatErrorResponse,
  errorHandler,
  notFoundHandler,
  asyncHandler,
  AppError,
  ValidationError,
};
