/**
 * ReviewDecision Model - T069
 * Represents an evaluation decision made by an admin on an idea
 */

export default class ReviewDecision {
  constructor(id, ideaId, status, comment, decisionDate = null, adminId) {
    this.id = id;
    this.ideaId = ideaId;
    this.status = status;
    this.comment = comment;
    this.decisionDate = decisionDate || new Date().toISOString();
    this.adminId = adminId;
  }

  /**
   * Returns review decision data for API responses
   */
  toJSON() {
    return {
      id: this.id,
      ideaId: this.ideaId,
      status: this.status,
      comment: this.comment,
      decisionDate: this.decisionDate,
      adminId: this.adminId,
    };
  }

  /**
   * Returns simplified review decision for idea responses
   * Used when including review decision data in idea objects
   */
  toSimpleJSON() {
    return {
      status: this.status,
      comment: this.comment,
      decisionDate: this.decisionDate,
    };
  }

  /**
   * Validates if the status is a valid review status
   * @param {string} status - The status to validate
   * @returns {boolean} - True if status is valid
   */
  static isValidStatus(status) {
    const validStatuses = ['submitted', 'under_review', 'accepted', 'rejected'];
    return validStatuses.includes(status);
  }

  /**
   * Validates if a status transition is allowed
   * @param {string} currentStatus - Current idea status
   * @param {string} newStatus - Proposed new status
   * @returns {boolean} - True if transition is allowed
   */
  static isValidTransition(currentStatus, newStatus) {
    const validTransitions = {
      'submitted': ['under_review'],
      'under_review': ['accepted', 'rejected'],
      'accepted': [], // Final state
      'rejected': [], // Final state
    };

    if (!validTransitions[currentStatus]) {
      return false;
    }

    return validTransitions[currentStatus].includes(newStatus);
  }

  /**
   * Gets the allowed next statuses for a current status
   * @param {string} currentStatus - Current idea status
   * @returns {string[]} - Array of allowed next statuses
   */
  static getAllowedTransitions(currentStatus) {
    const validTransitions = {
      'submitted': ['under_review'],
      'under_review': ['accepted', 'rejected'],
      'accepted': [],
      'rejected': [],
    };

    return validTransitions[currentStatus] || [];
  }

  /**
   * Validates if a comment is present and not empty
   * @param {string} comment - The comment to validate
   * @returns {boolean} - True if comment is valid
   */
  static isValidComment(comment) {
    return comment && typeof comment === 'string' && comment.trim().length > 0;
  }
}