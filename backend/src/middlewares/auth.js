import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';

/**
 * Middleware to verify JWT token from Authorization header
 * Expects: Authorization: Bearer <token>
 */
export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Extract bearer token

  if (!token) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'No token provided. Please log in.',
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.error('Token verification failed:', err.message);
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired token',
      });
    }

    // Attach user data to request
    req.user = user;
    next();
  });
}

/**
 * Generate JWT token for user
 */
export function generateToken(userId, email, role) {
  const token = jwt.sign(
    { id: userId, email, role },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRATION || '7d' }
  );
  return token;
}

/**
 * Verify token without middleware (for logout or token inspection)
 */
export function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return { valid: true, data: decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
}

/**
 * Decode token without verification (to inspect payload)
 */
export function decodeToken(token) {
  return jwt.decode(token);
}

export default {
  authenticateToken,
  generateToken,
  verifyToken,
  decodeToken,
};
