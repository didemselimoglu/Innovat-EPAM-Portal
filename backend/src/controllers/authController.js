/**
 * Authentication Controller - T030
 * HTTP request handlers for authentication endpoints
 */

import AuthService from '../services/AuthService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

/**
 * POST /auth/register
 * Register a new user
 */
export const register = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    return res.status(422).json({
      error: 'Email and password are required',
    });
  }

  try {
    const result = await AuthService.register(email, password);
    res.status(201).json({
      user: result.user,
      token: result.token,
    });
  } catch (error) {
    if (error.message.includes('Email already registered')) {
      return res.status(422).json({ error: error.message });
    }
    if (error.message.includes('Invalid email') || error.message.includes('Password')) {
      return res.status(422).json({ error: error.message });
    }
    throw error;
  }
});

/**
 * POST /auth/login
 * Login user and return JWT token
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    return res.status(422).json({
      error: 'Email and password are required',
    });
  }

  try {
    const result = await AuthService.login(email, password);
    res.status(200).json({
      user: result.user,
      token: result.token,
    });
  } catch (error) {
    if (error.message.includes('Invalid email')) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    throw error;
  }
});

/**
 * POST /auth/logout
 * Logout user (token removal handled on frontend)
 */
export const logout = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const result = await AuthService.logout(userId);
  res.status(200).json(result);
});

/**
 * GET /auth/me
 * Get current authenticated user
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  res.status(200).json({
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
  });
});

/**
 * POST /auth/change-password
 * Change user password
 */
export const changePassword = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(422).json({
      error: 'Current password and new password are required',
    });
  }

  const result = await AuthService.changePassword(userId, currentPassword, newPassword);
  res.status(200).json(result);
});
