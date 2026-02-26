/**
 * Idea Repository - T044
 * Data access layer for idea CRUD operations
 */

import Idea from '../models/Idea.js';
import { queryOne, queryAll, execute } from '../services/database.js';

export default class IdeaRepository {
  /**
   * Create a new idea
   */
  static async createIdea(title, description, category, submitterId) {
    const result = await execute(
      `INSERT INTO ideas (title, description, category, status, submitter_id)
       VALUES (?, ?, ?, ?, ?)`,
      [title, description, category, 'submitted', submitterId]
    );

    return result.lastID;
  }

  /**
   * Get idea by ID
   */
  static async getIdeaById(ideaId) {
    const row = await queryOne(
      'SELECT * FROM ideas WHERE id = ?',
      [ideaId]
    );

    return row ? Idea.fromDatabase(row) : null;
  }

  /**
   * Get all ideas (for admin)
   */
  static async getAllIdeas(limit = 50, offset = 0) {
    const rows = await queryAll(
      'SELECT * FROM ideas ORDER BY submission_date DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    return rows.map(row => Idea.fromDatabase(row));
  }

  /**
   * Get ideas by submitter (for user to see own ideas)
   */
  static async getIdeasBySubmitter(submitterId, limit = 50, offset = 0) {
    const rows = await queryAll(
      'SELECT * FROM ideas WHERE submitter_id = ? ORDER BY submission_date DESC LIMIT ? OFFSET ?',
      [submitterId, limit, offset]
    );

    return rows.map(row => Idea.fromDatabase(row));
  }

  /**
   * Get ideas by status (for filtering)
   */
  static async getIdeasByStatus(status, limit = 50, offset = 0) {
    const rows = await queryAll(
      'SELECT * FROM ideas WHERE status = ? ORDER BY submission_date DESC LIMIT ? OFFSET ?',
      [status, limit, offset]
    );

    return rows.map(row => Idea.fromDatabase(row));
  }

  /**
   * Update idea status
   */
  static async updateIdeaStatus(ideaId, newStatus) {
    const result = await execute(
      'UPDATE ideas SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [newStatus, ideaId]
    );

    return result.changes > 0;
  }

  /**
   * Update idea with review decision
   */
  static async updateIdea(ideaId, updates) {
    const setClauses = [];
    const values = [];

    Object.entries(updates).forEach(([key, value]) => {
      setClauses.push(`${key} = ?`);
      values.push(value);
    });

    values.push(ideaId);

    const result = await execute(
      `UPDATE ideas SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      values
    );

    return result.changes > 0;
  }

  /**
   * Delete idea
   */
  static async deleteIdea(ideaId) {
    const result = await execute(
      'DELETE FROM ideas WHERE id = ?',
      [ideaId]
    );

    return result.changes > 0;
  }

  /**
   * Get total count of ideas
   */
  static async getIdeaCount() {
    const row = await queryOne('SELECT COUNT(*) as count FROM ideas', []);
    return row.count;
  }

  /**
   * Get count of ideas by submitter
   */
  static async getSubmitterIdeaCount(submitterId) {
    const row = await queryOne(
      'SELECT COUNT(*) as count FROM ideas WHERE submitter_id = ?',
      [submitterId]
    );
    return row.count;
  }
}
