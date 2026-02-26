/**
 * Authentication Tests - T025
 * Tests for user registration, login, JWT validation, and protected routes
 */

import request from 'supertest';
import app from '../src/app.js';
import { initializeDatabase, closeDatabase, execute, get } from '../src/services/database.js';

describe('Authentication (User Story 1)', () => {
  let db;

  beforeAll(async () => {
    db = await initializeDatabase();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  beforeEach(async () => {
    // Clear users table before each test
    await execute('DELETE FROM users', []);
  });

  describe('POST /auth/register', () => {
    it('should register a new user with valid email and password', async () => {
      const res = await request(app).post('/auth/register').send({
        email: 'newuser@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('user');
      expect(res.body.user.email).toBe('newuser@example.com');
      expect(res.body).toHaveProperty('token');
      expect(res.body.token).toBeTruthy();
    });

    it('should not include password in response', async () => {
      const res = await request(app).post('/auth/register').send({
        email: 'user@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(201);
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('should reject duplicate email registration', async () => {
      // Register first user
      await request(app).post('/auth/register').send({
        email: 'duplicate@example.com',
        password: 'password123',
      });

      // Try to register with same email
      const res = await request(app).post('/auth/register').send({
        email: 'duplicate@example.com',
        password: 'different123',
      });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
    });

    it('should validate email format', async () => {
      const res = await request(app).post('/auth/register').send({
        email: 'invalid-email',
        password: 'password123',
      });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject missing email', async () => {
      const res = await request(app).post('/auth/register').send({
        password: 'password123',
      });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject missing password', async () => {
      const res = await request(app).post('/auth/register').send({
        email: 'user@example.com',
      });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject password that is too short', async () => {
      const res = await request(app).post('/auth/register').send({
        email: 'user@example.com',
        password: '123', // Too short
      });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
    });

    it('should set default role as submitter', async () => {
      const res = await request(app).post('/auth/register').send({
        email: 'newuser@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('submitter');
    });
  });

  describe('POST /auth/login', () => {
    beforeEach(async () => {
      // Create a test user
      await request(app).post('/auth/register').send({
        email: 'testuser@example.com',
        password: 'password123',
      });
    });

    it('should login with correct credentials', async () => {
      const res = await request(app).post('/auth/login').send({
        email: 'testuser@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('user');
      expect(res.body.user.email).toBe('testuser@example.com');
      expect(res.body).toHaveProperty('token');
      expect(res.body.token).toBeTruthy();
    });

    it('should return JWT token on successful login', async () => {
      const res = await request(app).post('/auth/login').send({
        email: 'testuser@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(200);
      const token = res.body.token;
      expect(token).toMatch(/^eyJ/); // JWT starts with eyJ (base64 for '{')
    });

    it('should reject incorrect password', async () => {
      const res = await request(app).post('/auth/login').send({
        email: 'testuser@example.com',
        password: 'wrongpassword',
      });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject non-existent email', async () => {
      const res = await request(app).post('/auth/login').send({
        email: 'nonexistent@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject missing email', async () => {
      const res = await request(app).post('/auth/login').send({
        password: 'password123',
      });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject missing password', async () => {
      const res = await request(app).post('/auth/login').send({
        email: 'testuser@example.com',
      });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('error');
    });

    it('should not return password in response', async () => {
      const res = await request(app).post('/auth/login').send({
        email: 'testuser@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(200);
      expect(res.body.user).not.toHaveProperty('password');
    });
  });

  describe('Protected Routes', () => {
    let userToken;
    let userId;

    beforeEach(async () => {
      // Create and login a user
      const registerRes = await request(app).post('/auth/register').send({
        email: `user${Date.now()}@example.com`,
        password: 'password123',
      });
      userId = registerRes.body.user.id;
      userToken = registerRes.body.token;
    });

    it('should access protected route with valid token', async () => {
      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('user');
      expect(res.body.user.id).toBe(userId);
    });

    it('should reject protected route without token', async () => {
      const res = await request(app).get('/auth/me');

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('error', 'Unauthorized');
    });

    it('should reject protected route with invalid token', async () => {
      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', 'Bearer invalid.token.here');

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject protected route with malformed auth header', async () => {
      const res = await request(app).get('/auth/me').set('Authorization', 'InvalidFormat');

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('JWT Token Validation', () => {
    let userToken;

    beforeEach(async () => {
      const res = await request(app).post('/auth/register').send({
        email: `jwtuser${Date.now()}@example.com`,
        password: 'password123',
      });
      userToken = res.body.token;
    });

    it('should have valid JWT structure', async () => {
      const parts = userToken.split('.');
      expect(parts.length).toBe(3); // JWT has 3 parts: header.payload.signature
    });

    it('should include user id in token payload', async () => {
      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toHaveProperty('id');
    });

    it('should include email in token payload', async () => {
      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toHaveProperty('email');
    });
  });

  describe('Password Hashing', () => {
    it('should hash password before storing', async () => {
      const email = `hashtest${Date.now()}@example.com`;
      const password = 'mypassword123';

      const res = await request(app).post('/auth/register').send({
        email,
        password,
      });

      expect(res.status).toBe(201);

      // Verify password is not stored in plain text
      const result = await get('SELECT password FROM users WHERE email = ?', [email]);
      expect(result.password).not.toBe(password);
      expect(result.password).toMatch(/^\$2[aby]\$\d{2}\$/); // bcrypt hash format: $2a$10$... or $2b$12$... etc
    });

    it('should correctly verify hashed password on login', async () => {
      const email = `verifytest${Date.now()}@example.com`;
      const password = 'correctpassword123';

      // Register
      await request(app).post('/auth/register').send({ email, password });

      // Login with correct password should work
      const loginRes = await request(app).post('/auth/login').send({ email, password });
      expect(loginRes.status).toBe(200);
    });
  });

  describe('POST /auth/logout', () => {
    let userToken;

    beforeEach(async () => {
      const res = await request(app).post('/auth/register').send({
        email: `logoutuser${Date.now()}@example.com`,
        password: 'password123',
      });
      userToken = res.body.token;
    });

    it('should logout authenticated user', async () => {
      const res = await request(app)
        .post('/auth/logout')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('message');
    });

    it('should reject logout without authentication', async () => {
      const res = await request(app).post('/auth/logout');

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('error');
    });
  });
});
