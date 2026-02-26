/**
 * Idea Listing Tests - T055
 * Tests for role-based filtering, access control, and listing endpoints
 */

import request from 'supertest';
import app from '../src/app.js';
import { initializeDatabase, closeDatabase, execute, queryAll } from '../src/services/database.js';

describe('Idea Listing (US3)', () => {
  let submitter1Token, submitter1Id;
  let submitter2Token, submitter2Id;
  let adminToken, adminId;
  let idea1Id, idea2Id, idea3Id;

  beforeAll(async () => {
    await initializeDatabase();

    // Clear out any leftover test data from previous runs
    await execute('DELETE FROM ideas', []);
    await execute('DELETE FROM users WHERE email LIKE ?', ['%@test.com']);

    // Clean up any existing test data
    await execute('DELETE FROM ideas', []);
    await execute('DELETE FROM users WHERE role IN (?, ?)', ['submitter', 'admin']);

    // Create submitter 1
    const submitter1Res = await request(app)
      .post('/auth/register')
      .send({
        email: 'submitter1@test.com',
        password: 'TestPass123!',
      });
    submitter1Token = submitter1Res.body.token;
    submitter1Id = submitter1Res.body.user.id;

    // Create submitter 2
    const submitter2Res = await request(app)
      .post('/auth/register')
      .send({
        email: 'submitter2@test.com',
        password: 'TestPass123!',
      });
    submitter2Token = submitter2Res.body.token;
    submitter2Id = submitter2Res.body.user.id;

    // Create admin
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

    // Get new token for admin (with admin role)
    const adminLoginRes = await request(app)
      .post('/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'AdminPass123!',
      });
    adminToken = adminLoginRes.body.token;

    // Create ideas from submitter 1
    const idea1Res = await request(app)
      .post('/ideas')
      .set('Authorization', `Bearer ${submitter1Token}`)
      .send({
        title: 'Energy Efficient Lighting',
        description: 'LED lighting system for offices',
        category: 'Sustainability',
      });
    idea1Id = idea1Res.body.idea.id;

    const idea2Res = await request(app)
      .post('/ideas')
      .set('Authorization', `Bearer ${submitter1Token}`)
      .send({
        title: 'Remote Work Tools',
        description: 'Collaboration platform for remote teams',
        category: 'Technology',
      });
    idea2Id = idea2Res.body.idea.id;

    // Create idea from submitter 2
    const idea3Res = await request(app)
      .post('/ideas')
      .set('Authorization', `Bearer ${submitter2Token}`)
      .send({
        title: 'Office Wellness Program',
        description: 'Mental health and wellness initiatives',
        category: 'Quality Enhancement',
      });
    idea3Id = idea3Res.body.idea.id;
  });

  afterAll(async () => {
    await execute('DELETE FROM ideas WHERE submitter_id IN (?, ?, ?)', [
      submitter1Id,
      submitter2Id,
      adminId,
    ]);
    await execute('DELETE FROM users WHERE id IN (?, ?, ?)', [
      submitter1Id,
      submitter2Id,
      adminId,
    ]);
    await closeDatabase();
  });

  describe('GET /ideas (Listing)', () => {
    it('should return 401 if unauthenticated', async () => {
      const res = await request(app).get('/ideas');

      expect(res.status).toBe(401);
      expect(res.body.error.toLowerCase()).toContain('unauthorized');
    });

    it('submitter should see only their own ideas', async () => {
      const res = await request(app)
        .get('/ideas')
        .set('Authorization', `Bearer ${submitter1Token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('ideas');
      expect(Array.isArray(res.body.ideas)).toBe(true);
      expect(res.body.ideas.length).toBe(2); // submitter1 has 2 ideas
      expect(res.body.ideas.every((idea) => idea.submitterId === submitter1Id)).toBe(true);
    });

    it('different submitter should see only their own ideas', async () => {
      const res = await request(app)
        .get('/ideas')
        .set('Authorization', `Bearer ${submitter2Token}`);

      expect(res.status).toBe(200);
      expect(res.body.ideas.length).toBe(1); // submitter2 has 1 idea
      expect(res.body.ideas[0].submitterId).toBe(submitter2Id);
    });

    it('admin should see all ideas', async () => {
      const res = await request(app)
        .get('/ideas')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.ideas.length).toBe(3); // admin sees all 3 ideas
    });

    it('should return correct idea metadata', async () => {
      const res = await request(app)
        .get('/ideas')
        .set('Authorization', `Bearer ${submitter1Token}`);

      const idea = res.body.ideas[0];
      expect(idea).toHaveProperty('id');
      expect(idea).toHaveProperty('title');
      expect(idea).toHaveProperty('description');
      expect(idea).toHaveProperty('category');
      expect(idea).toHaveProperty('status');
      expect(idea).toHaveProperty('submitterId');
    });

    it('should set default status to "submitted"', async () => {
      const res = await request(app)
        .get('/ideas')
        .set('Authorization', `Bearer ${submitter1Token}`);

      expect(res.body.ideas.every((idea) => idea.status === 'submitted')).toBe(true);
    });

    it('should include submission_date in response', async () => {
      const res = await request(app)
        .get('/ideas')
        .set('Authorization', `Bearer ${submitter1Token}`);

      expect(res.body.ideas[0]).toHaveProperty('submissionDate');
    });
  });

  describe('GET /ideas/:id (Detail)', () => {
    it('should return 401 if unauthenticated for detail', async () => {
      const res = await request(app).get(`/ideas/${idea1Id}`);

      expect(res.status).toBe(401);
      expect(res.body.error.toLowerCase()).toContain('unauthorized');
    });

    it('submitter should view their own idea detail', async () => {
      const res = await request(app)
        .get(`/ideas/${idea1Id}`)
        .set('Authorization', `Bearer ${submitter1Token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('idea');
      expect(res.body.idea.id).toBe(idea1Id);
      expect(res.body.idea.title).toBe('Energy Efficient Lighting');
    });

    it('submitter should NOT view other submitter ideas', async () => {
      const res = await request(app)
        .get(`/ideas/${idea3Id}`)
        .set('Authorization', `Bearer ${submitter1Token}`);

      expect(res.status).toBe(403);
      expect(res.body.error.toLowerCase()).toContain('forbidden');
    });

    it('admin should view any idea detail', async () => {
      const res = await request(app)
        .get(`/ideas/${idea1Id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.idea.id).toBe(idea1Id);
    });

    it('admin should view other submitter ideas', async () => {
      const res = await request(app)
        .get(`/ideas/${idea3Id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.idea.id).toBe(idea3Id);
    });

    it('should return 404 for non-existent idea', async () => {
      const res = await request(app)
        .get('/ideas/99999')
        .set('Authorization', `Bearer ${submitter1Token}`);

      expect(res.status).toBe(404);
    });

    it('should include all idea fields in detail response', async () => {
      const res = await request(app)
        .get(`/ideas/${idea1Id}`)
        .set('Authorization', `Bearer ${submitter1Token}`);

      const idea = res.body.idea;
      expect(idea).toHaveProperty('id');
      expect(idea).toHaveProperty('title');
      expect(idea).toHaveProperty('description');
      expect(idea).toHaveProperty('category');
      expect(idea).toHaveProperty('status');
      expect(idea).toHaveProperty('submitterId');
      expect(idea).toHaveProperty('submissionDate');
    });
  });
});
