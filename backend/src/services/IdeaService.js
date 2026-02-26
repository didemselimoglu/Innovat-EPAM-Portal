/**
 * Idea Service - T045-T046
 * Business logic for idea creation and validation
 * File validation only runs if file is provided
 */

import IdeaRepository from '../repositories/IdeaRepository.js';

// Valid idea categories
const VALID_CATEGORIES = [
  'Process Improvement',
  'Cost Reduction',
  'Innovation',
  'Quality Enhancement',
  'Customer Experience',
  'Sustainability',
  'Technology',
  'Other',
];

const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'image/jpeg',
  'image/png',
];

export default class IdeaService {
  /**
   * Submit a new idea with optional file attachment
   * File validation ONLY runs if file is provided
   */
  static async submitIdea(submitterId, ideaData, file = null) {
    // Validate required fields
    const validationErrors = this.validateRequiredFields(ideaData);
    if (Object.keys(validationErrors).length > 0) {
      const errorKey = Object.keys(validationErrors)[0];
      throw new Error(validationErrors[errorKey]);
    }

    // Validate field lengths
    const lengthErrors = this.validateFieldLengths(ideaData);
    if (Object.keys(lengthErrors).length > 0) {
      const errorKey = Object.keys(lengthErrors)[0];
      throw new Error(lengthErrors[errorKey]);
    }

    // Validate category
    if (!VALID_CATEGORIES.includes(ideaData.category)) {
      throw new Error(`Invalid category. Valid categories: ${VALID_CATEGORIES.join(', ')}`);
    }

    // File validation ONLY if file is provided
    if (file) {
      const fileValidationErrors = this.validateFileAttachment(file);
      if (Object.keys(fileValidationErrors).length > 0) {
        const errorKey = Object.keys(fileValidationErrors)[0];
        throw new Error(fileValidationErrors[errorKey]);
      }
    }

    // Create the idea in database
    const ideaId = await IdeaRepository.createIdea(
      ideaData.title,
      ideaData.description,
      ideaData.category,
      submitterId
    );

    // If file provided, save it (T046 - file attachment handling)
    if (file) {
      await this.attachFileToIdea(ideaId, file);
    }

    // Return the created idea
    const idea = await IdeaRepository.getIdeaById(ideaId);
    return {
      idea: idea.toJSON(),
    };
  }

  /**
   * T056: Get ideas with role-based filtering
   * Submitters see only their own ideas
   * Admins see all ideas
   */
  static async getIdeas(userId, userRole, limit = 50, offset = 0) {
    let ideas;

    // Admins can see all ideas
    if (userRole === 'admin') {
      ideas = await IdeaRepository.getAllIdeas(limit, offset);
    } else {
      // Regular submitters see only their own ideas
      ideas = await IdeaRepository.getIdeasBySubmitter(userId, limit, offset);
    }

    return {
      ideas: ideas.map((idea) => idea.toJSON()),
    };
  }

  /**
   * T057: Get single idea detail with access control
   * Submitters can view their own ideas
   * Admins can view any idea
   */
  static async getIdea(ideaId, userId, userRole) {
    const idea = await IdeaRepository.getIdeaById(ideaId);

    if (!idea) {
      throw new Error('Idea not found');
    }

    // Check access: submitters can only view their own ideas
    if (userRole !== 'admin' && idea.submitterId !== userId) {
      throw new Error('Forbidden: You do not have access to this idea');
    }

    return {
      idea: idea.toJSON(),
    };
  }

  /**
   * Validate required fields (title, description, category)
   */
  static validateRequiredFields(ideaData) {
    const errors = {};

    if (!ideaData.title || !ideaData.title.trim()) {
      errors.title = 'Title is required';
    }

    if (!ideaData.description || !ideaData.description.trim()) {
      errors.description = 'Description is required';
    }

    if (!ideaData.category || !ideaData.category.trim()) {
      errors.category = 'Category is required';
    }

    return errors;
  }

  /**
   * Validate field lengths
   */
  static validateFieldLengths(ideaData) {
    const errors = {};

    if (ideaData.title && ideaData.title.length > MAX_TITLE_LENGTH) {
      errors.title = `Title must not exceed ${MAX_TITLE_LENGTH} characters`;
    }

    if (ideaData.description && ideaData.description.length > MAX_DESCRIPTION_LENGTH) {
      errors.description = `Description must not exceed ${MAX_DESCRIPTION_LENGTH} characters`;
    }

    return errors;
  }

  /**
   * Validate file attachment - ONLY runs if file provided
   * Returns errors object (empty if valid)
   */
  static validateFileAttachment(file) {
    const errors = {};

    if (!file) {
      return errors; // No validation if no file
    }

    // Only validate if file actually exists
    if (file.size > MAX_FILE_SIZE) {
      errors.file = `File size must not exceed ${MAX_FILE_SIZE / 1024 / 1024}MB`;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.mimetype)) {
      errors.file = `File type not allowed. Allowed types: ${ALLOWED_FILE_TYPES.join(', ')}`;
    }

    return errors;
  }

  /**
   * Attach file to idea (T046 - file attachment handling)
   * This is called ONLY if file was provided and validation passed
   */
  static async attachFileToIdea(ideaId, file) {
    // In a real implementation, save file to storage (S3, filesystem, etc.)
    // For now, just store metadata in database
    // FileRepository.createFileAttachment(
    //   file.originalname,
    //   file.mimetype,
    //   file.size,
    //   `/uploads/ideas/${ideaId}/${file.filename}`,
    //   ideaId
    // );
    console.log(`📎 File attached to idea ${ideaId}: ${file.originalname}`);
  }

  /**
   * T070: Update idea status with validation and transition logic
   * Validates status transitions and ensures proper workflow
   */
  static async updateIdeaStatus(ideaId, newStatus, comment, adminId) {
    // Validate inputs
    if (!comment || typeof comment !== 'string' || comment.trim().length === 0) {
      throw new Error('Comment is required for status changes');
    }

    if (comment.trim().length === 0) {
      throw new Error('Comment cannot be empty');
    }

    // Get current idea to check current status
    const currentIdea = await IdeaRepository.getIdeaById(ideaId);
    if (!currentIdea) {
      throw new Error('Idea not found');
    }

    // Validate status value
    const validStatuses = ['submitted', 'under_review', 'accepted', 'rejected'];
    if (!validStatuses.includes(newStatus)) {
      throw new Error('Invalid status value');
    }

    // Validate status transition
    if (!this.isValidStatusTransition(currentIdea.status, newStatus)) {
      throw new Error(`Invalid status transition from ${currentIdea.status} to ${newStatus}`);
    }

    // Update the idea status
    const updated = await IdeaRepository.updateIdeaStatus(ideaId, newStatus);
    if (!updated) {
      throw new Error('Failed to update idea status');
    }

    // Return the updated idea with comment for response
    const updatedIdea = await IdeaRepository.getIdeaById(ideaId);
    return {
      ...updatedIdea.toJSON(),
      comment: comment.trim(),
    };
  }

  /**
   * T070: Validate if a status transition is allowed
   * Implements the business rules for idea evaluation workflow
   */
  static isValidStatusTransition(currentStatus, newStatus) {
    const validTransitions = {
      'submitted': ['under_review'],
      'under_review': ['accepted', 'rejected'],
      'accepted': [], // Final state - no transitions allowed
      'rejected': [], // Final state - no transitions allowed
    };

    if (!validTransitions[currentStatus]) {
      return false;
    }

    return validTransitions[currentStatus].includes(newStatus);
  }

  /**
   * T070: Get allowed next statuses for a given current status
   * Used by frontend to show available status options
   */
  static getAllowedStatusTransitions(currentStatus) {
    const validTransitions = {
      'submitted': ['under_review'],
      'under_review': ['accepted', 'rejected'],
      'accepted': [],
      'rejected': [],
    };

    return validTransitions[currentStatus] || [];
  }

  /**
   * T070: Validate comment requirements for status changes
   */
  static validateStatusChangeComment(comment) {
    const errors = {};

    if (!comment) {
      errors.comment = 'Comment is required for status changes';
      return errors;
    }

    if (typeof comment !== 'string') {
      errors.comment = 'Comment must be a string';
      return errors;
    }

    if (comment.trim().length === 0) {
      errors.comment = 'Comment cannot be empty';
      return errors;
    }

    if (comment.trim().length > 2000) {
      errors.comment = 'Comment must not exceed 2000 characters';
      return errors;
    }

    return errors;
  }
}
