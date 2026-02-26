/**
 * Ideas Controller - T047, T072
 * HTTP request handlers for idea submission and evaluation endpoints
 */

import IdeaService from '../services/IdeaService.js';
import ReviewService from '../services/ReviewService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

/**
 * POST /ideas
 * Submit a new idea with optional file attachment
 */
export const submitIdea = asyncHandler(async (req, res) => {
  const { title, description, category, benefits, estimatedImpact } = req.body;
  const submitterId = req.user.id;
  const file = req.file || null;

  try {
    const result = await IdeaService.submitIdea(
      submitterId,
      { title, description, category, benefits, estimatedImpact },
      file
    );

    res.status(201).json(result);
  } catch (error) {
    // Validation errors
    if (
      error.message.includes('required') ||
      error.message.includes('Invalid') ||
      error.message.includes('must not exceed') ||
      error.message.includes('not allowed')
    ) {
      return res.status(422).json({ error: error.message });
    }

    // Other errors
    throw error;
  }
});

/**
 * GET /ideas
 * Get ideas list (role-based filtering)
 */
export const getIdeas = asyncHandler(async (req, res) => {
  const { limit = 50, offset = 0 } = req.query;
  const userId = req.user.id;
  const userRole = req.user.role;

  const result = await IdeaService.getIdeas(userId, userRole, parseInt(limit), parseInt(offset));

  res.status(200).json(result);
});

/**
 * GET /ideas/:id
 * Get idea details (with access control)
 */
export const getIdeaDetail = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  try {
    const result = await IdeaService.getIdea(parseInt(id), userId, userRole);
    res.status(200).json(result);
  } catch (error) {
    if (error.message === 'Idea not found') {
      return res.status(404).json({ error: 'Idea not found' });
    }

    if (error.message.includes('Forbidden')) {
      return res.status(403).json({ error: error.message });
    }

    throw error;
  }
});

/**
 * PATCH /ideas/:id/status - T072
 * Update idea status with evaluation workflow (admin only)
 * Requires comment and validates status transitions
 */
export const updateIdeaStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, comment } = req.body;
  const adminId = req.user.id;

  // Validate request data
  const validationErrors = ReviewService.validateEvaluationRequest(id, status, comment, adminId);
  if (Object.keys(validationErrors).length > 0) {
    const errorKey = Object.keys(validationErrors)[0];
    return res.status(400).json({ error: validationErrors[errorKey] });
  }

  try {
    // Use ReviewService to handle the complete evaluation workflow
    const result = await ReviewService.evaluateIdea(parseInt(id), status, comment, adminId);
    
    // Return the updated idea with status and comment
    res.status(200).json({
      id: result.idea.id,
      title: result.idea.title,
      description: result.idea.description,
      category: result.idea.category,
      status: result.idea.status,
      comment: result.reviewDecision.comment,
      submitterId: result.idea.submitterId,
      submissionDate: result.idea.submissionDate,
      updatedAt: result.idea.updatedAt,
    });
  } catch (error) {
    if (error.message === 'Idea not found') {
      return res.status(404).json({ error: 'Idea not found' });
    }

    if (error.message === 'Comment is required for status changes') {
      return res.status(400).json({ error: 'Comment is required for status changes' });
    }

    if (error.message === 'Comment cannot be empty') {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }

    if (error.message.includes('Invalid status transition')) {
      return res.status(400).json({ error: error.message });
    }

    if (error.message === 'Invalid status value') {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    // Other validation errors
    if (error.message.includes('required') || error.message.includes('Invalid')) {
      return res.status(400).json({ error: error.message });
    }

    throw error;
  }
});

/**
 * GET /ideas/:id/status-transitions - T072
 * Get allowed status transitions for an idea (admin only)
 */
export const getAllowedStatusTransitions = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const allowedStatuses = await ReviewService.getAllowedNextStatuses(parseInt(id));
    res.status(200).json({ allowedTransitions: allowedStatuses });
  } catch (error) {
    if (error.message === 'Idea not found') {
      return res.status(404).json({ error: 'Idea not found' });
    }
    throw error;
  }
});
