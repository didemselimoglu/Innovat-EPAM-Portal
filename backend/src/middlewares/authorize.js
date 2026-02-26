/**
 * Middleware to check user role and authorize access
 * Usage: authorize('admin') or authorize(['admin', 'reviewer'])
 */
export function authorize(allowedRoles) {
  // Support both string and array of roles
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return (req, res, next) => {
    // Ensure user is authenticated first
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    // Check if user's role is in allowed roles
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. Required roles: ${roles.join(', ')}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
}

/**
 * Middleware to check if user is accessing their own resources
 * Usage: authorize_owner
 * Expects: req.user.id and req.params.userId or req.body.user_id
 */
export function authorizeOwner(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication required',
    });
  }

  const userId = Number(req.params.userId || req.body.user_id);
  const adminRole = req.user.role === 'admin';
  const isOwner = req.user.id === userId;

  if (!adminRole && !isOwner) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You can only access your own resources',
    });
  }

  next();
}

export default {
  authorize,
  authorizeOwner,
};
