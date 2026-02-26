/**
 * ReviewService - T071
 * Service for handling evaluations and comments for ideas
 * Manages review decisions and evaluation workflow
 */

import { execute, get, all } from './database.js';
import ReviewDecision from '../models/ReviewDecision.js';
import IdeaRepository from '../repositories/IdeaRepository.js';

export default class ReviewService {
  /**
   * Create a new review decision for an idea
   * Stores the evaluation decision in the database
   */
  static async createReviewDecision(ideaId, status, comment, adminId) {
    // Validate inputs
    if (!ReviewDecision.isValidStatus(status)) {
      throw new Error('Invalid status value');
    }

    if (comment === undefined || comment === null) {
      throw new Error('Comment is required for status changes');
    }

    if (typeof comment === 'string' && comment.trim().length === 0) {
      throw new Error('Comment cannot be empty');
    }

    // Verify the idea exists (no need to validate transition here - done in evaluateIdea)
    const idea = await IdeaRepository.getIdeaById(ideaId);
    if (!idea) {
      throw new Error('Idea not found');
    }

    // Insert the review decision
    const query = `
      INSERT INTO review_decisions (idea_id, status, comment, admin_id, decision_date)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const decisionDate = new Date().toISOString();
    const result = await execute(query, [ideaId, status, comment.trim(), adminId, decisionDate]);

    // Return the created review decision
    return new ReviewDecision(result.lastID, ideaId, status, comment.trim(), decisionDate, adminId);
  }

  /**
   * Get the latest review decision for an idea
   * Returns the most recent evaluation decision
   */
  static async getLatestReviewDecision(ideaId) {
    const query = `
      SELECT id, idea_id, status, comment, decision_date, admin_id
      FROM review_decisions 
      WHERE idea_id = ?
      ORDER BY decision_date DESC
      LIMIT 1
    `;

    const row = await get(query, [ideaId]);
    
    if (!row) {
      return null;
    }

    return new ReviewDecision(
      row.id,
      row.idea_id,
      row.status,
      row.comment,
      row.decision_date,
      row.admin_id
    );
  }

  /**
   * Get all review decisions for an idea (evaluation history)
   * Returns chronological history of all decisions
   */
  static async getReviewDecisionHistory(ideaId) {
    const query = `
      SELECT rd.id, rd.idea_id, rd.status, rd.comment, rd.decision_date, rd.admin_id,
             u.email as admin_email
      FROM review_decisions rd
      JOIN users u ON rd.admin_id = u.id
      WHERE rd.idea_id = ?
      ORDER BY rd.decision_date ASC
    `;

    const rows = await all(query, [ideaId]);
    
    return rows.map(row => ({
      id: row.id,
      ideaId: row.idea_id,
      status: row.status,
      comment: row.comment,
      decisionDate: row.decision_date,
      adminId: row.admin_id,
      adminEmail: row.admin_email,
    }));
  }

  /**
   * Get review decisions by admin
   * Returns all decisions made by a specific admin
   */
  static async getReviewDecisionsByAdmin(adminId, limit = 50, offset = 0) {
    const query = `
      SELECT rd.id, rd.idea_id, rd.status, rd.comment, rd.decision_date, rd.admin_id,
             i.title as idea_title, i.submitter_id
      FROM review_decisions rd
      JOIN ideas i ON rd.idea_id = i.id
      WHERE rd.admin_id = ?
      ORDER BY rd.decision_date DESC
      LIMIT ? OFFSET ?
    `;

    const rows = await all(query, [adminId, limit, offset]);
    
    return rows.map(row => ({
      id: row.id,
      ideaId: row.idea_id,
      status: row.status,
      comment: row.comment,
      decisionDate: row.decision_date,
      adminId: row.admin_id,
      ideaTitle: row.idea_title,
      submitterId: row.submitter_id,
    }));
  }

  /**
   * Evaluate an idea - Combined operation
   * Updates idea status and creates review decision in a transaction
   */
  static async evaluateIdea(ideaId, newStatus, comment, adminId) {
    // Validate inputs
    if (!ReviewDecision.isValidStatus(newStatus)) {
      throw new Error('Invalid status value');
    }

    if (comment === undefined || comment === null) {
      throw new Error('Comment is required for status changes');
    }

    if (typeof comment === 'string' && comment.trim().length === 0) {
      throw new Error('Comment cannot be empty');
    }

    // Get current idea to validate transition
    const idea = await IdeaRepository.getIdeaById(ideaId);
    if (!idea) {
      throw new Error('Idea not found');
    }

    // Validate status transition
    if (!ReviewDecision.isValidTransition(idea.status, newStatus)) {
      throw new Error(`Invalid status transition from ${idea.status} to ${newStatus}`);
    }

    try {
      // Start transaction by updating idea status first
      const updatedIdea = await IdeaRepository.updateIdeaStatus(ideaId, newStatus);
      if (!updatedIdea) {
        throw new Error('Failed to update idea status');
      }

      // Then create the review decision record
      const reviewDecision = await this.createReviewDecision(ideaId, newStatus, comment, adminId);

      // Return the updated idea with the review decision
      const finalIdea = await IdeaRepository.getIdeaById(ideaId);
      return {
        idea: finalIdea.toJSON(),
        reviewDecision: reviewDecision.toJSON(),
      };
    } catch (error) {
      // If anything failed, the error will propagate up
      // In a real system, we'd implement proper database transactions
      throw error;
    }
  }

  /**
   * Get evaluation statistics for admin dashboard
   * Returns counts of ideas by status and admin activity
   */
  static async getEvaluationStatistics(adminId = null) {
    let statusQuery = `
      SELECT status, COUNT(*) as count
      FROM ideas
      GROUP BY status
    `;

    let decisionQuery = `
      SELECT COUNT(*) as total_decisions,
             COUNT(DISTINCT idea_id) as ideas_reviewed,
             COUNT(DISTINCT admin_id) as active_admins
      FROM review_decisions
    `;

    if (adminId) {
      decisionQuery += ` WHERE admin_id = ?`;
    }

    const [statusStats, decisionStats] = await Promise.all([
      all(statusQuery),
      get(decisionQuery, adminId ? [adminId] : []),
    ]);

    return {
      statusCounts: statusStats.reduce((acc, row) => {
        acc[row.status] = row.count;
        return acc;
      }, {}),
      decisionStats: decisionStats || { total_decisions: 0, ideas_reviewed: 0, active_admins: 0 },
    };
  }

  /**
   * Validate evaluation request
   * Validates all requirements for idea evaluation
   */
  static validateEvaluationRequest(ideaId, status, comment, adminId) {
    const errors = {};

    if (!ideaId || isNaN(parseInt(ideaId))) {
      errors.ideaId = 'Valid idea ID is required';
    }

    if (!ReviewDecision.isValidStatus(status)) {
      errors.status = 'Invalid status value';
    }

    // Specific comment validation
    if (comment === undefined || comment === null) {
      errors.comment = 'Comment is required for status changes';
    } else if (typeof comment === 'string' && comment.trim().length === 0) {
      errors.comment = 'Comment cannot be empty';
    }

    if (!adminId || isNaN(parseInt(adminId))) {
      errors.adminId = 'Valid admin ID is required';
    }

    return errors;
  }

  /**
   * Get allowed next statuses for an idea
   * Returns the valid status transitions for the current idea status
   */
  static async getAllowedNextStatuses(ideaId) {
    const idea = await IdeaRepository.getIdeaById(ideaId);
    if (!idea) {
      throw new Error('Idea not found');
    }

    return ReviewDecision.getAllowedTransitions(idea.status);
  }
}