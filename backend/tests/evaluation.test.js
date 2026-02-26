/**
 * Evaluation Tests - T068
 * Tests for status transitions, admin authorization, and evaluation workflow
 */

import request from 'supertest';
import app from '../src/app.js';
import { initializeDatabase, closeDatabase, execute, get } from '../src/services/database.js';
import { generateToken } from '../src/middlewares/auth.js';

describe('Evaluation Workflow (User Story 4)', () => {
  let db;
  let adminToken;
  let submitterToken;
  let ideaId;
  let adminUser;
  let submitterUser;

  beforeAll(async () => {
    db = await initializeDatabase();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  beforeEach(async () => {
    // Clear all tables before each test
    await execute('DELETE FROM review_decisions', []);
    await execute('DELETE FROM file_attachments', []);
    await execute('DELETE FROM ideas', []);
    await execute('DELETE FROM users', []);

    // Create admin user
    const adminRes = await request(app).post('/auth/register').send({
      email: 'admin@example.com',
      password: 'password123'
    });
    adminUser = adminRes.body.user;
    
    // Promote user to admin
    await execute('UPDATE users SET role = ? WHERE id = ?', ['admin', adminUser.id]);
    
    // Generate new token with admin role
    adminToken = generateToken(adminUser.id, adminUser.email, 'admin');

    // Create submitter user
    const submitterRes = await request(app).post('/auth/register').send({
      email: 'submitter@example.com',
      password: 'password123'
    });
    submitterToken = submitterRes.body.token;
    submitterUser = submitterRes.body.user;

    // Create a test idea
    const ideaRes = await request(app)
      .post('/ideas')
      .set('Authorization', `Bearer ${submitterToken}`)
      .send({
        title: 'Test Innovation Idea',
        description: 'This is a test idea for evaluation',
        category: 'Technology'
      });
    ideaId = ideaRes.body.idea.id;
  });

  describe('PATCH /ideas/:id/status - Admin Authorization', () => {
    it('should allow admin to change idea status', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Starting review process'
        });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('under_review');
      expect(res.body.comment).toBe('Starting review process');
    });

    it('should prevent submitters from changing idea status', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${submitterToken}`)
        .send({
          status: 'under_review',
          comment: 'Trying to change status'
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toBe('Access denied. Required roles: admin. Your role: submitter');
    });

    it('should prevent unauthenticated users from changing status', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .send({
          status: 'under_review',
          comment: 'Unauthorized attempt'
        });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('No token provided. Please log in.');
    });
  });

  describe('PATCH /ideas/:id/status - Status Transitions', () => {
    it('should allow valid transition from submitted to under_review', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Moving to review phase'
        });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('under_review');
    });

    it('should allow valid transition from under_review to accepted', async () => {
      // First move to under_review
      await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Starting review'
        });

      // Then move to accepted
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'accepted',
          comment: 'Idea approved for implementation'
        });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('accepted');
    });

    it('should allow valid transition from under_review to rejected', async () => {
      // First move to under_review
      await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Starting review'
        });

      // Then move to rejected
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'rejected',
          comment: 'Idea does not meet current requirements'
        });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('rejected');
    });

    it('should prevent invalid transition from submitted to accepted', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'accepted',
          comment: 'Trying to skip review'
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Invalid status transition from submitted to accepted');
    });

    it('should prevent invalid transition from submitted to rejected', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'rejected',
          comment: 'Trying to skip review'
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Invalid status transition from submitted to rejected');
    });

    it('should prevent transition back from accepted to under_review', async () => {
      // Move through valid transitions
      await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Starting review'
        });

      await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'accepted',
          comment: 'Accepting idea'
        });

      // Try to move back
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Trying to go back'
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Invalid status transition from accepted to under_review');
    });

    it('should prevent transition back from rejected to under_review', async () => {
      // Move through valid transitions
      await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Starting review'
        });

      await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'rejected',
          comment: 'Rejecting idea'
        });

      // Try to move back
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Trying to go back'
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Invalid status transition from rejected to under_review');
    });
  });

  describe('PATCH /ideas/:id/status - Comment Requirements', () => {
    it('should require comment for status changes', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review'
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Comment is required for status changes');
    });

    it('should reject empty comment', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: ''
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Comment cannot be empty');
    });

    it('should reject comment with only whitespace', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: '   '
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Comment cannot be empty');
    });

    it('should accept valid comment with status change', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'This idea has potential and warrants further review'
        });

      expect(res.status).toBe(200);
      expect(res.body.comment).toBe('This idea has potential and warrants further review');
    });
  });

  describe('PATCH /ideas/:id/status - Review Decision Storage', () => {
    it('should store review decision in database', async () => {
      await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Moving to review phase'
        });

      // Check if review decision was stored
      const reviewDecision = await get(
        'SELECT * FROM review_decisions WHERE idea_id = ? ORDER BY decision_date DESC LIMIT 1',
        [ideaId]
      );

      expect(reviewDecision).toBeTruthy();
      expect(reviewDecision.status).toBe('under_review');
      expect(reviewDecision.comment).toBe('Moving to review phase');
      expect(reviewDecision.admin_id).toBe(adminUser.id);
      expect(reviewDecision.idea_id).toBe(ideaId);
    });

    it('should store multiple review decisions for idea workflow', async () => {
      // First decision: under_review
      await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Starting review'
        });

      // Second decision: accepted
      await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'accepted',
          comment: 'Approved after review'
        });

      // Check both decisions were stored
      const reviewDecisions = await get(
        'SELECT COUNT(*) as count FROM review_decisions WHERE idea_id = ?',
        [ideaId]
      );

      expect(reviewDecisions.count).toBe(2);
    });
  });

  describe('PATCH /ideas/:id/status - Error Handling', () => {
    it('should handle non-existent idea', async () => {
      const res = await request(app)
        .patch('/ideas/99999/status')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Trying to review non-existent idea'
        });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Idea not found');
    });

    it('should handle invalid status values', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'invalid_status',
          comment: 'Trying invalid status'
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Invalid status value');
    });

    it('should return updated idea with all relevant fields', async () => {
      const res = await request(app)
        .patch(`/ideas/${ideaId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'under_review',
          comment: 'Complete status change'
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('id');
      expect(res.body).toHaveProperty('title');
      expect(res.body).toHaveProperty('status');
      expect(res.body).toHaveProperty('comment');
      expect(res.body.id).toBe(ideaId);
      expect(res.body.status).toBe('under_review');
    });
  });
});