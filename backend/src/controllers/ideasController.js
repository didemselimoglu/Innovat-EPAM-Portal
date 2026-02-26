/**
 * Ideas Controller - T047
 * HTTP request handlers for idea submission endpoints
 */

import IdeaService from '../services/IdeaService.js';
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
 * PATCH /ideas/:id/status
 * Update idea status (admin only)
 */
export const updateIdeaStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, comment } = req.body;

  // Validate comment is provided for status change
  if (!comment || !comment.trim()) {
    return res.status(422).json({ error: 'Comment is required for status change' });
  }

  try {
    const idea = await IdeaService.updateIdeaStatus(parseInt(id), status);
    res.status(200).json({ idea: idea.toJSON() });
  } catch (error) {
    if (error.message.includes('not found')) {
      return res.status(404).json({ error: 'Idea not found' });
    }

    if (error.message.includes('Invalid')) {
      return res.status(422).json({ error: error.message });
    }

    throw error;
  }
});
