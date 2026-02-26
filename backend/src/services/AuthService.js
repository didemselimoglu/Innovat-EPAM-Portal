/**
 * Authentication Service - T028/T029
 * Business logic for user registration, login, logout, password hashing, JWT tokens
 */

import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import UserRepository from '../repositories/UserRepository.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '7d';
const BCRYPT_SALT_ROUNDS = 10;

export default class AuthService {
  /**
   * Register a new user
   * Validates email format, checks for duplicates, hashes password
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{user, token}>}
   */
  static async register(email, password) {
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }

    // Validate password length
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }

    // Check if user already exists
    const existingUser = await UserRepository.getUserByEmail(email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, BCRYPT_SALT_ROUNDS);

    // Create user
    const user = await UserRepository.createUser({
      email,
      password: hashedPassword,
      role: 'submitter',
    });

    // Generate token
    const token = this.generateToken(user);

    return {
      user: user.toAuthResponse(),
      token,
    };
  }

  /**
   * Login user
   * Verifies email and password against stored hash
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{user, token}>}
   */
  static async login(email, password) {
    // Find user by email
    const user = await UserRepository.getUserByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Compare password with hash
    const passwordMatch = await bcryptjs.compare(password, user.password);
    if (!passwordMatch) {
      throw new Error('Invalid email or password');
    }

    // Generate token
    const token = this.generateToken(user);

    return {
      user: user.toAuthResponse(),
      token,
    };
  }

  /**
   * Logout user (token invalidation handled on frontend)
   * Backend logs the logout for audit purposes
   * @param {number} userId
   * @returns {Promise<{message}>}
   */
  static async logout(userId) {
    // In a real application, you might:
    // 1. Add token to a blacklist
    // 2. Record logout timestamp for user
    // For now, logout is handled client-side by removing token
    return {
      message: 'Logged out successfully',
    };
  }

  /**
   * Generate JWT token
   * @param {User} user
   * @returns {string} JWT token
   */
  static generateToken(user) {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRATION }
    );
  }

  /**
   * Verify JWT token
   * @param {string} token
   * @returns {object} Decoded token payload
   */
  static verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Change user password
   * @param {number} userId
   * @param {string} currentPassword
   * @param {string} newPassword
   * @returns {Promise<{message}>}
   */
  static async changePassword(userId, currentPassword, newPassword) {
    // Validate new password
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long');
    }

    // Get user
    const user = await UserRepository.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const passwordMatch = await bcryptjs.compare(currentPassword, user.password);
    if (!passwordMatch) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await bcryptjs.hash(newPassword, BCRYPT_SALT_ROUNDS);

    // Update user password
    await UserRepository.updateUser(userId, { password: hashedPassword });

    return {
      message: 'Password changed successfully',
    };
  }
}
