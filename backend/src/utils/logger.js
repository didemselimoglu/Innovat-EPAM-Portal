/**
 * Simple logger utility for errors and info
 */

const LOG_LEVELS = {
  error: 'ERROR',
  warn: 'WARN',
  info: 'INFO',
  debug: 'DEBUG',
};

/**
 * Format log message with timestamp
 */
function formatLog(level, message, data = null) {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level}]`;

  if (data) {
    return `${prefix} ${message} ${JSON.stringify(data)}`;
  }
  return `${prefix} ${message}`;
}

/**
 * Log error
 */
export function error(message, data = null) {
  const log = formatLog(LOG_LEVELS.error, message, data);
  console.error(log);
}

/**
 * Log warning
 */
export function warn(message, data = null) {
  const log = formatLog(LOG_LEVELS.warn, message, data);
  console.warn(log);
}

/**
 * Log info
 */
export function info(message, data = null) {
  const log = formatLog(LOG_LEVELS.info, message, data);
  console.log(log);
}

/**
 * Log debug (only in development)
 */
export function debug(message, data = null) {
  if (process.env.NODE_ENV === 'development') {
    const log = formatLog(LOG_LEVELS.debug, message, data);
    console.log(log);
  }
}

/**
 * Log API request
 */
export function logRequest(req) {
  const { method, originalUrl, ip } = req;
  const userId = req.user ? req.user.id : 'anonymous';
  info(`${method} ${originalUrl}`, { ip, userId });
}

/**
 * Log API response
 */
export function logResponse(req, status, responseTime = 0) {
  const { method, originalUrl } = req;
  const userId = req.user ? req.user.id : 'anonymous';
  info(`Response ${status} ${method} ${originalUrl}`, {
    userId,
    responseTime: `${responseTime}ms`,
  });
}

export default {
  error,
  warn,
  info,
  debug,
  logRequest,
  logResponse,
};
