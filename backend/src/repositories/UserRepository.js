/**
 * User Repository - T027
 * Data access layer for User operations
 */

import { run, all, get } from '../services/database.js';
import User from '../models/User.js';

export default class UserRepository {
  /**
   * Create a new user
   * @param {Object} userData - { email, password, role }
   * @returns {Promise<User>}
   */
  static async createUser(userData) {
    const { email, password, role = 'submitter' } = userData;
    const createdAt = new Date().toISOString();

    const result = await run(
      'INSERT INTO users (email, password, role, created_at) VALUES (?, ?, ?, ?)',
      [email, password, role, createdAt]
    );

    return new User(result.lastID, email, password, role, createdAt);
  }

  /**
   * Get user by email
   * @param {string} email
   * @returns {Promise<User|null>}
   */
  static async getUserByEmail(email) {
    const row = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (!row) return null;
    return new User(row.id, row.email, row.password, row.role, row.created_at);
  }

  /**
   * Get user by ID
   * @param {number} id
   * @returns {Promise<User|null>}
   */
  static async getUserById(id) {
    const row = await get('SELECT * FROM users WHERE id = ?', [id]);
    if (!row) return null;
    return new User(row.id, row.email, row.password, row.role, row.created_at);
  }

  /**
   * Get all users
   * @returns {Promise<Array<User>>}
   */
  static async getAllUsers() {
    const rows = await all('SELECT * FROM users', []);
    return rows.map(row => new User(row.id, row.email, row.password, row.role, row.created_at));
  }

  /**
   * Update user
   * @param {number} id
   * @param {Object} updates - { email, password, role }
   * @returns {Promise<User>}
   */
  static async updateUser(id, updates) {
    const user = await this.getUserById(id);
    if (!user) throw new Error('User not found');

    const { email = user.email, password = user.password, role = user.role } = updates;

    await run(
      'UPDATE users SET email = ?, password = ?, role = ? WHERE id = ?',
      [email, password, role, id]
    );

    return new User(id, email, password, role, user.createdAt);
  }

  /**
   * Delete user
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  static async deleteUser(id) {
    const result = await run('DELETE FROM users WHERE id = ?', [id]);
    return result.changes > 0;
  }
}
