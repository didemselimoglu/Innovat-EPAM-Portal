/**
 * Authentication Service - Frontend T037
 * API calls for authentication
 */

import api from './api.js';

class AuthService {
  /**
   * Register a new user
   */
  async registerUser(email, password) {
    try {
      const response = await api.authAPI.post('/register', { email, password });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Registration failed' };
    }
  }

  /**
   * Login user
   */
  async loginUser(email, password) {
    try {
      const response = await api.authAPI.post('/login', { email, password });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Login failed' };
    }
  }

  /**
   * Logout user
   */
  async logoutUser() {
    try {
      const response = await api.authAPI.post('/logout');
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Logout failed' };
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser() {
    try {
      const response = await api.authAPI.get('/me');
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch user' };
    }
  }

  /**
   * Change password
   */
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await api.authAPI.post('/change-password', {
        currentPassword,
        newPassword,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Password change failed' };
    }
  }
}

export default new AuthService();
