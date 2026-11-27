/**
 * Integration tests for authentication. They run against a REAL MongoDB but in
 * a separate database (`serveease_test`), so your `serveease` data is never touched.
 *
 *   cd backend && npm test        (needs MONGODB_URI in backend/.env)
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';

// Must be set BEFORE the app is imported (config is read once at import time).
process.env.NODE_ENV = 'test';
process.env.MONGODB_DB_NAME = 'serveease_test';
process.env.BCRYPT_ROUNDS = '4'; // fast hashing in tests only
process.env.AUTH_RATE_LIMIT_MAX = '1000';
process.env.JWT_SECRET ||= 'test-only-secret-that-is-at-least-32-characters-long';

const { default: app } = await import('../src/app.js');
const { connectDB, disconnectDB } = await import('../src/config/db.js');
const { User } = await import('../src/models/User.js');
const { PROFILE_DIR } = await import('../src/middleware/upload.js');

const API = '/api/v1';
const COOKIE = 'serveease_token';
const validUser = {
  name: 'Test User',
  email: 'test.user@example.com',
  phone: '9876543210',
  password: 'Passw0rd123',
};
// 1x1 transparent PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

const cookieHeader = (res) => res.headers['set-cookie']?.find((c) => c.startsWith(`${COOKIE}=`));

before(async () => {
  await connectDB();
  // Safety guard: never wipe a real database.
  assert.ok(mongoose.connection.name.endsWith('_test'), 'Refusing to run tests on a non-test database');
  await User.init();
  await User.deleteMany({});
});

after(async () => {
  await User.deleteMany({});
  await disconnectDB();
});

describe('registration', () => {
  test('registers a new user, starts a session and never leaks the password', async () => {
    const res = await request(app).post(`${API}/auth/register`).send(validUser);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, validUser.email);
    assert.equal(res.body.data.user.phone, '+919876543210');
    assert.equal(res.body.data.user.role, 'user');
    assert.equal(res.body.data.user.password, undefined);
    assert.ok(!JSON.stringify(res.body).includes('$2'), 'no bcrypt hash in response');
    assert.ok(!JSON.stringify(res.body).includes(validUser.password));

    const cookie = cookieHeader(res);
    assert.ok(cookie, 'auth cookie is set');
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /SameSite=Lax/i);
    assert.equal(res.body.data.token, undefined, 'token is never in the body');
  });

  test('stores a bcrypt hash, not the plain password', async () => {
    const stored = await User.findOne({ email: validUser.email }).select('+password');
    assert.notEqual(stored.password, validUser.password);
    assert.match(stored.password, /^\$2[aby]\$/);
  });

  test('rejects a duplicate email (case-insensitive) with 409', async () => {
    const res = await request(app)
      .post(`${API}/auth/register`)
      .send({ ...validUser, email: 'TEST.USER@example.com' });
    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'DUPLICATE');
  });

  test('rejects invalid input with field-level 422 errors', async () => {
    const res = await request(app)
      .post(`${API}/auth/register`)
      .send({ name: 'A', email: 'not-an-email', phone: '123', password: 'short' });
    assert.equal(res.status, 422);
    const fields = res.body.errors.map((e) => e.field).sort();
    assert.deepEqual(fields, ['email', 'name', 'password', 'phone']);
  });

  test('ignores role / privilege fields sent by the client', async () => {
    const res = await request(app)
      .post(`${API}/auth/register`)
      .send({ ...validUser, email: 'sneaky@example.com', role: 'admin', isAdmin: true });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.user.role, 'user');
    const stored = await User.findOne({ email: 'sneaky@example.com' });
    assert.equal(stored.role, 'user');
  });

  test('accepts an optional profile photo and serves it back', async () => {
    const res = await request(app)
      .post(`${API}/auth/register`)
      .field('name', 'Photo User')
      .field('email', 'photo@example.com')
      .field('phone', '+91 98765 43211')
      .field('password', validUser.password)
      .attach('profileImage', PNG, { filename: 'me.png', contentType: 'image/png' });

    assert.equal(res.status, 201);
    const url = res.body.data.user.profileImage;
    assert.match(url, /^\/uploads\/profiles\/[0-9a-f-]+\.png$/);

    const file = await request(app).get(url);
    assert.equal(file.status, 200);
    fs.unlinkSync(path.join(PROFILE_DIR, path.basename(url)));
  });

  test('rejects a fake image (wrong file signature) and leaves nothing on disk', async () => {
    const before = fs.readdirSync(PROFILE_DIR).length;
    const res = await request(app)
      .post(`${API}/auth/register`)
      .field('name', 'Fake Image')
      .field('email', 'fake@example.com')
      .field('phone', '9876543212')
      .field('password', validUser.password)
      .attach('profileImage', Buffer.from('<script>alert(1)</script>'), {
        filename: 'x.png',
        contentType: 'image/png',
      });
    assert.equal(res.status, 400);
    assert.equal(fs.readdirSync(PROFILE_DIR).length, before);
    assert.equal(await User.countDocuments({ email: 'fake@example.com' }), 0);
  });
});

describe('login', () => {
  test('logs in with correct credentials', async () => {
    const res = await request(app)
      .post(`${API}/auth/login`)
      .send({ email: validUser.email, password: validUser.password });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.email, validUser.email);
    assert.match(cookieHeader(res), /HttpOnly/i);
  });

  test('rejects a wrong password with a generic 401', async () => {
    const res = await request(app)
      .post(`${API}/auth/login`)
      .send({ email: validUser.email, password: 'WrongPass123' });
    assert.equal(res.status, 401);
    assert.equal(res.body.code, 'INVALID_CREDENTIALS');
    assert.equal(cookieHeader(res), undefined);
  });

  test('gives the SAME error for an unknown email (no user enumeration)', async () => {
    const res = await request(app)
      .post(`${API}/auth/login`)
      .send({ email: 'nobody@example.com', password: 'Passw0rd123' });
    assert.equal(res.status, 401);
    assert.equal(res.body.message, 'Invalid email or password');
  });

  test('rejects NoSQL-injection style payloads', async () => {
    const res = await request(app)
      .post(`${API}/auth/login`)
      .send({ email: { $gt: '' }, password: { $gt: '' } });
    assert.equal(res.status, 422);
  });
});

describe('protected endpoint GET /auth/me', () => {
  test('401 without a cookie', async () => {
    const res = await request(app).get(`${API}/auth/me`);
    assert.equal(res.status, 401);
  });

  test('401 with a tampered cookie', async () => {
    const res = await request(app).get(`${API}/auth/me`).set('Cookie', `${COOKIE}=not.a.jwt`);
    assert.equal(res.status, 401);
  });

  test('200 with a valid session, and it survives repeated requests ("page refresh")', async () => {
    const agent = request.agent(app); // keeps cookies like a browser
    await agent.post(`${API}/auth/login`).send({ email: validUser.email, password: validUser.password });

    const first = await agent.get(`${API}/auth/me`);
    assert.equal(first.status, 200);
    assert.equal(first.body.data.user.email, validUser.email);
    assert.equal(first.body.data.user.password, undefined);

    const afterRefresh = await agent.get(`${API}/auth/me`);
    assert.equal(afterRefresh.status, 200);
  });

  test('a cookie saved from login still works from a brand-new client', async () => {
    const login = await request(app)
      .post(`${API}/auth/login`)
      .send({ email: validUser.email, password: validUser.password });
    const cookie = cookieHeader(login).split(';')[0];

    const res = await request(app).get(`${API}/auth/me`).set('Cookie', cookie);
    assert.equal(res.status, 200);
  });
});

describe('logout', () => {
  test('clears the cookie and ends the session', async () => {
    const agent = request.agent(app);
    await agent.post(`${API}/auth/login`).send({ email: validUser.email, password: validUser.password });
    assert.equal((await agent.get(`${API}/auth/me`)).status, 200);

    const out = await agent.post(`${API}/auth/logout`);
    assert.equal(out.status, 200);
    assert.match(cookieHeader(out), /Expires=Thu, 01 Jan 1970/);

    assert.equal((await agent.get(`${API}/auth/me`)).status, 401);
  });
});

describe('admin area', () => {
  const admin = { name: 'Admin Person', email: 'admin@example.com', phone: '+919876543299', password: 'AdminPass123' };

  before(async () => {
    await User.create({ ...admin, role: 'admin' }); // provisioned directly, like the seed script
  });

  test('admin can log in via /auth/admin/login and reach /admin/overview', async () => {
    const agent = request.agent(app);
    const login = await agent.post(`${API}/auth/admin/login`).send({ email: admin.email, password: admin.password });
    assert.equal(login.status, 200);
    assert.equal(login.body.data.user.role, 'admin');

    const overview = await agent.get(`${API}/admin/overview`);
    assert.equal(overview.status, 200);
    assert.ok(overview.body.data.totalUsers >= 2);
  });

  test('a normal user cannot use the admin login', async () => {
    const res = await request(app)
      .post(`${API}/auth/admin/login`)
      .send({ email: validUser.email, password: validUser.password });
    assert.equal(res.status, 401);
  });

  test('a normal user gets 403 on admin routes; anonymous gets 401', async () => {
    const agent = request.agent(app);
    await agent.post(`${API}/auth/login`).send({ email: validUser.email, password: validUser.password });
    assert.equal((await agent.get(`${API}/admin/overview`)).status, 403);
    assert.equal((await request(app).get(`${API}/admin/overview`)).status, 401);
  });
});

describe('platform basics', () => {
  test('health endpoint reports a connected database', async () => {
    const res = await request(app).get(`${API}/health`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.database, 'connected');
  });

  test('unknown routes return a JSON 404', async () => {
    const res = await request(app).get(`${API}/does-not-exist`);
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  test('requests from a non-allowed browser origin are rejected', async () => {
    const res = await request(app)
      .post(`${API}/auth/login`)
      .set('Origin', 'https://evil.example')
      .send({ email: validUser.email, password: validUser.password });
    assert.equal(res.status, 403);
  });
});
