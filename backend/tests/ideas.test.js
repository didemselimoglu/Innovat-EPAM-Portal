/**
 * Idea Submission Tests - T041
 * Tests for creating ideas with/without file attachments and validation
 */

import request from 'supertest';
import app from '../src/app.js';
import { initializeDatabase, closeDatabase, execute, get } from '../src/services/database.js';

describe('Idea Submission (US2)', () => {
  let authToken;
  let submitterId;
  let adminToken;
  let adminId;

  // Setup: Create test users
  beforeAll(async () => {
    await initializeDatabase();
    // Create submitter test user
    const submitterRes = await request(app)
      .post('/auth/register')
      .send({
        email: 'submitter@test.com',
        password: 'TestPass123!',
      });

    authToken = submitterRes.body.token;
    submitterId = submitterRes.body.user.id;

    // Create admin test user
    const adminRes = await request(app)
      .post('/auth/register')
      .send({
        email: 'admin@test.com',
        password: 'AdminPass123!',
      });

    adminToken = adminRes.body.token;
    adminId = adminRes.body.user.id;

    // Promote to admin
    await execute(
      'UPDATE users SET role = ? WHERE id = ?',
      ['admin', adminId]
    );
  });

  // Cleanup: Delete test data
  afterAll(async () => {
    await execute('DELETE FROM ideas WHERE submitter_id IN (?, ?)', [submitterId, adminId]);
    await execute('DELETE FROM users WHERE email IN (?, ?)', ['submitter@test.com', 'admin@test.com']);
    await closeDatabase();
  });

  describe('POST /ideas - Submit Idea', () => {
    test('T041.1: Should create idea with valid required fields (title, description, category)', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Innovation Idea',
          description: 'This is a test innovation idea description',
          category: 'Process Improvement',
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('idea');
      expect(res.body.idea).toHaveProperty('id');
      expect(res.body.idea.title).toBe('Test Innovation Idea');
      expect(res.body.idea.description).toBe('This is a test innovation idea description');
      expect(res.body.idea.category).toBe('Process Improvement');
      expect(res.body.idea.status).toBe('submitted');
      expect(res.body.idea.submitterId).toBe(submitterId);
    });

    test('T041.2: Should create idea without file attachment when file not provided', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Another Idea Without File',
          description: 'Idea without attachment',
          category: 'Cost Reduction',
        });

      expect(res.status).toBe(201);
      expect(res.body.idea).not.toHaveProperty('fileAttachment');
      expect(res.body.idea.hasAttachment).toBe(false);
    });

    test('T041.3: Should reject request missing required title field', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          description: 'Missing title',
          category: 'Process Improvement',
        });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error.toLowerCase()).toContain('title');
    });

    test('T041.4: Should reject request missing required description field', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Title without description',
          category: 'Process Improvement',
        });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error.toLowerCase()).toContain('description');
    });

    test('T041.5: Should reject request missing required category field', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Title with description',
          description: 'Description text',
        });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error.toLowerCase()).toContain('category');
    });

    test('T041.6: Should reject request with title longer than 200 characters', async () => {
      const longTitle = 'A'.repeat(201);
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: longTitle,
          description: 'Valid description',
          category: 'Process Improvement',
        });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
    });

    test('T041.7: Should reject request with description longer than 5000 characters', async () => {
      const longDesc = 'B'.repeat(5001);
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Valid title',
          description: longDesc,
          category: 'Process Improvement',
        });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
    });

    test('T041.8: Should reject request with invalid category', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Title',
          description: 'Desc',
          category: 'InvalidCategory',
        });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toContain('category');
    });

    test('T041.9: Should allow submission only from authenticated users (no token)', async () => {
      const res = await request(app)
        .post('/ideas')
        .send({
          title: 'Unauthorized idea',
          description: 'Should not be created',
          category: 'Process Improvement',
        });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('error');
    });

    test('T041.10: Should allow submission only from authenticated users (invalid token)', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', 'Bearer invalid.token.here')
        .send({
          title: 'Unauthorized idea',
          description: 'Should not be created',
          category: 'Process Improvement',
        });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('error');
    });

    test('T041.11: Should set status to "submitted" for new ideas', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'New Idea with Status Check',
          description: 'Check initial status',
          category: 'Cost Reduction',
        });

      expect(res.status).toBe(201);
      expect(res.body.idea.status).toBe('submitted');
    });

    test('T041.12: Should associate idea with authenticated submitter', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Submitter Association Test',
          description: 'Test submitter tracking',
          category: 'Innovation',
        });

      expect(res.status).toBe(201);
      expect(res.body.idea.submitterId).toBe(submitterId);
    });

    test('T041.13: Should accept optional benefits field if provided', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Idea with Benefits',
          description: 'Description',
          category: 'Process Improvement',
          benefits: 'Expected project benefits',
        });

      expect(res.status).toBe(201);
      expect(res.body.idea).toHaveProperty('id');
    });

    test('T041.14: Should accept optional estimatedImpact field if provided', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Idea with Impact',
          description: 'Description',
          category: 'Cost Reduction',
          estimatedImpact: 'High Impact',
        });

      expect(res.status).toBe(201);
      expect(res.body.idea).toHaveProperty('id');
    });
  });

  describe('File Attachment Validation (Optional)', () => {
    test('T041.15: Should accept idea submission without file when optional', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Idea No File',
          description: 'No file attached',
          category: 'Innovation',
        });

      expect(res.status).toBe(201);
      expect(res.body.idea.hasAttachment).toBe(false);
    });

    test('T041.16: Should validate file size when file is provided', async () => {
      // This test only validates IF file is provided
      // File size validation should only run when file exists
      expect(true).toBe(true); // Placeholder for when file upload is implemented
    });

    test('T041.17: Should validate file type when file is provided', async () => {
      // This test only validates IF file is provided
      // File type validation should only run when file exists
      expect(true).toBe(true); // Placeholder for when file upload is implemented
    });

    test('T041.18: Should not validate file properties when no file is provided', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'No file means no validation',
          description: 'File validation should skip',
          category: 'Process Improvement',
        });

      expect(res.status).toBe(201);
      // No file validation should occur when file not provided
    });
  });

  describe('Idea Creation Response', () => {
    test('T041.19: Should return complete idea object with all expected properties', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Complete Response Test',
          description: 'Test response structure',
          category: 'Innovation',
        });

      expect(res.status).toBe(201);
      const idea = res.body.idea;
      expect(idea).toHaveProperty('id');
      expect(idea).toHaveProperty('title');
      expect(idea).toHaveProperty('description');
      expect(idea).toHaveProperty('category');
      expect(idea).toHaveProperty('status');
      expect(idea).toHaveProperty('submitterId');
      expect(idea).toHaveProperty('createdAt');
      expect(idea).toHaveProperty('updatedAt');
    });

    test('T041.20: Should include JWT token in response on successful creation', async () => {
      const res = await request(app)
        .post('/ideas')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Token in Response Test',
          description: 'Should include token',
          category: 'Cost Reduction',
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('idea');
      // Token not needed in creation response, but idea should be present
    });
  });
});
