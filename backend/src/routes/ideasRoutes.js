/**
 * Ideas Routes - T048
 * Endpoints for idea submission, listing, and evaluation
 */

import express from 'express';
import { authenticateToken } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import multer from 'multer';
import {
  submitIdea,
  getIdeas,
  getIdeaDetail,
  updateIdeaStatus,
  getAllowedStatusTransitions,
} from '../controllers/ideasController.js';

const router = express.Router();

// Configure multer for file uploads (optional)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

// Public routes (no authentication required)
// None for ideas - all require authentication

// Protected routes (authentication required)

/**
 * POST /ideas
 * Submit a new idea
 * Requires: authentication, optional file upload
 */
router.post('/', authenticateToken, upload.single('file'), submitIdea);

/**
 * GET /ideas
 * Get ideas list (role-based)
 * Requires: authentication
 * Submitters see only their ideas, admins see all
 */
router.get('/', authenticateToken, getIdeas);

/**
 * GET /ideas/:id
 * Get idea details
 * Requires: authentication
 */
router.get('/:id', authenticateToken, getIdeaDetail);

/**
 * PATCH /ideas/:id/status
 * Update idea status (change workflow state)
 * Requires: admin role
 */
router.patch(
  '/:id/status',
  authenticateToken,
  authorize('admin'),
  updateIdeaStatus
);

/**
 * GET /ideas/:id/status-transitions
 * Get allowed status transitions for an idea
 * Requires: admin role
 */
router.get(
  '/:id/status-transitions',
  authenticateToken,
  authorize('admin'),
  getAllowedStatusTransitions
);

export default router;
