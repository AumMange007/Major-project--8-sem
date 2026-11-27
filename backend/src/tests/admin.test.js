/**
 * Integration tests for Admin moderation API.
 *
 * Covers:
 *  - Admin-only authorization on all admin endpoints
 *  - Hide / unhide listing moderation
 *  - Hidden listings excluded from public browsing
 *  - Seller cannot override admin moderation (reactivate hidden listing)
 *  - User suspension / reactivation
 *  - Suspended user blocked from listing mutations
 *  - Admin cannot suspend themselves
 *  - Admin stats endpoint returns real data
 */

import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { env } from '../config/env.js';
import app from '../app.js';
import { Listing } from '../models/Listing.js';
import { User } from '../models/User.js';

// ── DB lifecycle ──────────────────────────────────────────────────────────────

before(async () => {
  const uri = env.MONGODB_URI;
  await mongoose.connect(uri, { dbName: 'serveease_test' });
});

beforeEach(async () => {
  await Listing.deleteMany({});
  await User.deleteMany({});
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

// ── Helpers ───────────────────────────────────────────────────────────────────

const API = '/api/v1';

async function registerUser(overrides = {}) {
  const defaults = {
    name: 'Test User',
    email: 'user@example.com',
    phone: '9876543210',
    password: 'Password1',
  };
  const payload = { ...defaults, ...overrides };
  const agent = request.agent(app);
  const res = await agent.post(`${API}/auth/register`).send(payload).expect(201);
  return { agent, user: res.body.data.user };
}

async function registerAdmin() {
  const { agent, user } = await registerUser({
    name: 'Admin User',
    email: 'admin@example.com',
    phone: '9876543211',
  });
  // Promote to admin directly in DB
  await User.findByIdAndUpdate(user.id, { role: 'admin' });
  // Re-login to get fresh session with admin role
  const adminAgent = request.agent(app);
  await adminAgent
    .post(`${API}/auth/login`)
    .send({ email: 'admin@example.com', password: 'Password1' })
    .expect(200);
  const meRes = await adminAgent.get(`${API}/auth/me`).expect(200);
  return { agent: adminAgent, user: meRes.body.data.user };
}

const validListing = {
  title: 'Spacious 2BHK in Kalawad Road',
  description: 'Well-ventilated flat, close to schools and market.',
  category: 'property-rentals',
  price: 12000,
  priceType: 'monthly',
  locality: 'Kalawad Road',
};

// ── Authorization ─────────────────────────────────────────────────────────────

describe('Admin authorization', () => {
  it('rejects unauthenticated access to admin stats', async () => {
    await request(app).get(`${API}/admin/stats`).expect(401);
  });

  it('rejects normal user from admin stats', async () => {
    const { agent } = await registerUser();
    await agent.get(`${API}/admin/stats`).expect(403);
  });

  it('rejects normal user from admin listings', async () => {
    const { agent } = await registerUser();
    await agent.get(`${API}/admin/listings`).expect(403);
  });

  it('rejects normal user from admin users', async () => {
    const { agent } = await registerUser();
    await agent.get(`${API}/admin/users`).expect(403);
  });

  it('allows admin to access stats', async () => {
    const { agent } = await registerAdmin();
    const res = await agent.get(`${API}/admin/stats`).expect(200);
    assert.equal(res.body.success, true);
    assert.ok('totalUsers' in res.body.data);
    assert.ok('totalListings' in res.body.data);
    assert.ok('activeListings' in res.body.data);
    assert.ok('inactiveListings' in res.body.data);
  });
});

// ── Listing Moderation ────────────────────────────────────────────────────────

describe('Admin listing moderation', () => {
  it('admin can hide a listing', async () => {
    const { agent: sellerAgent } = await registerUser();
    const createRes = await sellerAgent.post(`${API}/listings`).send(validListing).expect(201);
    const listingId = createRes.body.data.listing.id;

    const { agent: adminAgent } = await registerAdmin();
    const hideRes = await adminAgent.patch(`${API}/admin/listings/${listingId}/hide`).expect(200);
    assert.equal(hideRes.body.data.listing.moderationHidden, true);
  });

  it('admin can unhide a listing', async () => {
    const { agent: sellerAgent } = await registerUser();
    const createRes = await sellerAgent.post(`${API}/listings`).send(validListing).expect(201);
    const listingId = createRes.body.data.listing.id;

    const { agent: adminAgent } = await registerAdmin();
    await adminAgent.patch(`${API}/admin/listings/${listingId}/hide`).expect(200);
    const unhideRes = await adminAgent.patch(`${API}/admin/listings/${listingId}/unhide`).expect(200);
    assert.equal(unhideRes.body.data.listing.moderationHidden, false);
  });

  it('hidden listings are excluded from public browse', async () => {
    const { agent: sellerAgent } = await registerUser();
    const createRes = await sellerAgent.post(`${API}/listings`).send(validListing).expect(201);
    const listingId = createRes.body.data.listing.id;

    // Before hide: visible publicly
    let browseRes = await request(app).get(`${API}/listings`).expect(200);
    assert.equal(browseRes.body.data.listings.length, 1);

    // Hide it
    const { agent: adminAgent } = await registerAdmin();
    await adminAgent.patch(`${API}/admin/listings/${listingId}/hide`).expect(200);

    // After hide: invisible publicly
    browseRes = await request(app).get(`${API}/listings`).expect(200);
    assert.equal(browseRes.body.data.listings.length, 0);
  });

  it('seller cannot reactivate an admin-hidden listing', async () => {
    const { agent: sellerAgent } = await registerUser();
    const createRes = await sellerAgent.post(`${API}/listings`).send(validListing).expect(201);
    const listingId = createRes.body.data.listing.id;

    const { agent: adminAgent } = await registerAdmin();
    await adminAgent.patch(`${API}/admin/listings/${listingId}/hide`).expect(200);

    // Seller tries to set status=active
    const updateRes = await sellerAgent
      .put(`${API}/listings/${listingId}`)
      .send({ status: 'active' })
      .expect(403);
    assert.equal(updateRes.body.success, false);
  });

  it('normal user cannot hide a listing', async () => {
    const { agent: sellerAgent } = await registerUser();
    const createRes = await sellerAgent.post(`${API}/listings`).send(validListing).expect(201);
    const listingId = createRes.body.data.listing.id;

    await sellerAgent.patch(`${API}/admin/listings/${listingId}/hide`).expect(403);
  });

  it('admin listings endpoint returns paginated data', async () => {
    const { agent: adminAgent } = await registerAdmin();
    const res = await adminAgent.get(`${API}/admin/listings`).expect(200);
    assert.ok('listings' in res.body.data);
    assert.ok('pagination' in res.body.data);
    assert.ok('totalPages' in res.body.data.pagination);
  });
});

// ── User Suspension ───────────────────────────────────────────────────────────

describe('Admin user suspension', () => {
  it('admin can suspend a user', async () => {
    const { user: normalUser } = await registerUser();
    const { agent: adminAgent } = await registerAdmin();

    const res = await adminAgent.patch(`${API}/admin/users/${normalUser.id}/suspend`).expect(200);
    assert.equal(res.body.data.user.suspended, true);
  });

  it('admin can reactivate a suspended user', async () => {
    const { user: normalUser } = await registerUser();
    const { agent: adminAgent } = await registerAdmin();

    await adminAgent.patch(`${API}/admin/users/${normalUser.id}/suspend`).expect(200);
    const res = await adminAgent.patch(`${API}/admin/users/${normalUser.id}/reactivate`).expect(200);
    assert.equal(res.body.data.user.suspended, false);
  });

  it('admin cannot suspend themselves', async () => {
    const { agent: adminAgent, user: adminUser } = await registerAdmin();
    const res = await adminAgent.patch(`${API}/admin/users/${adminUser.id}/suspend`).expect(400);
    assert.equal(res.body.success, false);
  });

  it('admin cannot suspend another admin', async () => {
    // Create second admin
    const { user: admin2 } = await registerUser({
      name: 'Admin Two',
      email: 'admin2@example.com',
      phone: '9876543212',
    });
    await User.findByIdAndUpdate(admin2.id, { role: 'admin' });

    const { agent: adminAgent } = await registerAdmin();
    const res = await adminAgent.patch(`${API}/admin/users/${admin2.id}/suspend`).expect(400);
    assert.equal(res.body.success, false);
  });

  it('suspended user is blocked from creating listings', async () => {
    const { agent: userAgent, user: normalUser } = await registerUser();
    const { agent: adminAgent } = await registerAdmin();

    // Suspend the user
    await adminAgent.patch(`${API}/admin/users/${normalUser.id}/suspend`).expect(200);

    // Suspended user tries to create a listing
    const res = await userAgent.post(`${API}/listings`).send(validListing).expect(403);
    assert.equal(res.body.success, false);
  });

  it('suspended user is blocked from editing listings', async () => {
    const { agent: userAgent, user: normalUser } = await registerUser();

    // Create listing before suspension
    const createRes = await userAgent.post(`${API}/listings`).send(validListing).expect(201);
    const listingId = createRes.body.data.listing.id;

    // Suspend the user
    const { agent: adminAgent } = await registerAdmin();
    await adminAgent.patch(`${API}/admin/users/${normalUser.id}/suspend`).expect(200);

    // Suspended user tries to update listing
    const updateRes = await userAgent
      .put(`${API}/listings/${listingId}`)
      .send({ title: 'Updated Title For Test' })
      .expect(403);
    assert.equal(updateRes.body.success, false);
  });

  it('normal user cannot suspend other users', async () => {
    const { agent: userAgent } = await registerUser();
    const { user: user2 } = await registerUser({
      name: 'User Two',
      email: 'user2@example.com',
      phone: '9876543213',
    });

    await userAgent.patch(`${API}/admin/users/${user2.id}/suspend`).expect(403);
  });

  it('admin users endpoint returns users with listing counts', async () => {
    const { agent: adminAgent } = await registerAdmin();
    const res = await adminAgent.get(`${API}/admin/users`).expect(200);
    assert.ok('users' in res.body.data);
    assert.ok('pagination' in res.body.data);
    // Every user entry should have listingsCount
    for (const u of res.body.data.users) {
      assert.ok('listingsCount' in u);
    }
  });
});
