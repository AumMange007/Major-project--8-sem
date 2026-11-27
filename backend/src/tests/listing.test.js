/**
 * Integration tests for the Listing API.
 *
 * Runner : node:test  (npm test)
 * Client : supertest
 *
 * Strategy
 * ─────────
 * • Each test file opens its own mongoose connection to a *test* database
 *   (MONGODB_URI from env, DB name overridden to "serveease_test").
 * • We spin up the Express app directly (no separate server process).
 * • After every test we wipe the Listings and Users collections.
 * • Authentication is performed the real way (register → cookie) so we
 *   exercise the full stack without mocking.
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

/** Register + login a user, return { agent } where agent is a supertest agent that
 *  carries the session cookie automatically. */
async function loginAs(userData = {}) {
  const defaults = {
    name: 'Test User',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'Password1',
  };
  const payload = { ...defaults, ...userData };

  const agent = request.agent(app);

  // Register (also logs the user in via cookie)
  const res = await agent.post(`${API}/auth/register`).send(payload).expect(201);
  assert.equal(res.body.success, true);

  return { agent, user: res.body.data.user };
}

const validListing = {
  title: 'Spacious 2BHK in Kalawad Road',
  description: 'Well-ventilated flat, close to schools and market.',
  category: 'property-rentals',
  price: 12000,
  priceType: 'monthly',
  locality: 'Kalawad Road',
};

// ── Test suites ───────────────────────────────────────────────────────────────

describe('POST /api/v1/listings', () => {
  it('authenticated user can create a listing', async () => {
    const { agent } = await loginAs();

    const res = await agent.post(`${API}/listings`).send(validListing).expect(201);

    assert.equal(res.body.success, true);
    assert.equal(res.body.data.listing.title, validListing.title);
    assert.equal(res.body.data.listing.status, 'active');
    // seller must be set by server, not taken from body
    assert.ok(res.body.data.listing.seller, 'seller should be present');
  });

  it('unauthenticated request is rejected with 401', async () => {
    const res = await request(app).post(`${API}/listings`).send(validListing).expect(401);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'UNAUTHENTICATED');
  });

  it('invalid category returns 422 with field error', async () => {
    const { agent } = await loginAs();

    const res = await agent
      .post(`${API}/listings`)
      .send({ ...validListing, category: 'not-a-real-category' })
      .expect(422);

    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'VALIDATION_ERROR');
    const categoryErr = res.body.errors?.find((e) => e.field === 'category');
    assert.ok(categoryErr, 'should report a category field error');
  });

  it('negative price returns 422', async () => {
    const { agent } = await loginAs();

    const res = await agent
      .post(`${API}/listings`)
      .send({ ...validListing, price: -500 })
      .expect(422);

    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'VALIDATION_ERROR');
    const priceErr = res.body.errors?.find((e) => e.field === 'price');
    assert.ok(priceErr, 'should report a price field error');
  });

  it('seller cannot be injected through request body', async () => {
    const { agent, user } = await loginAs();

    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await agent
      .post(`${API}/listings`)
      .send({ ...validListing, seller: fakeId })
      .expect(201);

    // seller must equal the authenticated user, not the fake id from body
    assert.notEqual(res.body.data.listing.seller, fakeId);
    assert.equal(String(res.body.data.listing.seller), String(user.id));
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('GET /api/v1/listings', () => {
  it('public visitor can browse active listings', async () => {
    // Create a listing as a real user
    const { agent } = await loginAs();
    await agent.post(`${API}/listings`).send(validListing).expect(201);

    // Public (no cookie) should see it
    const res = await request(app).get(`${API}/listings`).expect(200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data.listings));
    assert.equal(res.body.data.listings.length, 1);
  });

  it('inactive listings are not visible to the public', async () => {
    const { agent } = await loginAs();
    // Create then deactivate
    const create = await agent.post(`${API}/listings`).send(validListing).expect(201);
    const id = create.body.data.listing.id;
    await agent.put(`${API}/listings/${id}`).send({ status: 'inactive' }).expect(200);

    const res = await request(app).get(`${API}/listings`).expect(200);
    assert.equal(res.body.data.listings.length, 0);
  });

  it('filters by category', async () => {
    const { agent } = await loginAs();
    await agent.post(`${API}/listings`).send(validListing).expect(201); // property-rentals
    await agent
      .post(`${API}/listings`)
      .send({ ...validListing, title: 'Old Honda Activa', category: 'vehicles', priceType: 'fixed', price: 45000 })
      .expect(201);

    const res = await request(app).get(`${API}/listings?category=vehicles`).expect(200);
    assert.equal(res.body.data.listings.length, 1);
    assert.equal(res.body.data.listings[0].category, 'vehicles');
  });

  it('pagination works', async () => {
    const { agent } = await loginAs();
    // Create 3 listings
    for (let i = 0; i < 3; i++) {
      await agent
        .post(`${API}/listings`)
        .send({ ...validListing, title: `Listing ${i}` })
        .expect(201);
    }

    const res = await request(app).get(`${API}/listings?page=1&limit=2`).expect(200);
    assert.equal(res.body.data.listings.length, 2);
    assert.equal(res.body.data.pagination.total, 3);
    assert.equal(res.body.data.pagination.totalPages, 2);
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('PUT /api/v1/listings/:id', () => {
  it('owner can update their own listing', async () => {
    const { agent } = await loginAs();
    const create = await agent.post(`${API}/listings`).send(validListing).expect(201);
    const id = create.body.data.listing.id;

    const res = await agent
      .put(`${API}/listings/${id}`)
      .send({ title: 'Updated Title', price: 15000 })
      .expect(200);

    assert.equal(res.body.data.listing.title, 'Updated Title');
    assert.equal(res.body.data.listing.price, 15000);
  });

  it('non-owner receives 403', async () => {
    const { agent: ownerAgent } = await loginAs({ email: 'owner@test.com' });
    const create = await ownerAgent.post(`${API}/listings`).send(validListing).expect(201);
    const id = create.body.data.listing.id;

    // A second user tries to update
    const { agent: otherAgent } = await loginAs({ email: 'other@test.com' });
    const res = await otherAgent
      .put(`${API}/listings/${id}`)
      .send({ title: 'Hijacked Title' })
      .expect(403);

    assert.equal(res.body.code, 'FORBIDDEN');
  });

  it('unauthenticated update returns 401', async () => {
    const { agent } = await loginAs();
    const create = await agent.post(`${API}/listings`).send(validListing).expect(201);
    const id = create.body.data.listing.id;

    await request(app).put(`${API}/listings/${id}`).send({ title: 'No Auth' }).expect(401);
  });

  it('empty update body returns 422', async () => {
    const { agent } = await loginAs();
    const create = await agent.post(`${API}/listings`).send(validListing).expect(201);
    const id = create.body.data.listing.id;

    const res = await agent.put(`${API}/listings/${id}`).send({}).expect(422);
    assert.equal(res.body.code, 'VALIDATION_ERROR');
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('DELETE /api/v1/listings/:id', () => {
  it('owner can delete their own listing', async () => {
    const { agent } = await loginAs();
    const create = await agent.post(`${API}/listings`).send(validListing).expect(201);
    const id = create.body.data.listing.id;

    await agent.delete(`${API}/listings/${id}`).expect(200);

    // Should be gone
    const inDB = await Listing.findById(id);
    assert.equal(inDB, null);
  });

  it('non-owner receives 403', async () => {
    const { agent: ownerAgent } = await loginAs({ email: 'owner2@test.com' });
    const create = await ownerAgent.post(`${API}/listings`).send(validListing).expect(201);
    const id = create.body.data.listing.id;

    const { agent: otherAgent } = await loginAs({ email: 'other2@test.com' });
    const res = await otherAgent.delete(`${API}/listings/${id}`).expect(403);
    assert.equal(res.body.code, 'FORBIDDEN');
  });

  it('unauthenticated delete returns 401', async () => {
    const { agent } = await loginAs();
    const create = await agent.post(`${API}/listings`).send(validListing).expect(201);
    const id = create.body.data.listing.id;

    await request(app).delete(`${API}/listings/${id}`).expect(401);
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('GET /api/v1/listings/my-listings', () => {
  it("returns only the authenticated user's own listings", async () => {
    const { agent: agentA } = await loginAs({ email: 'a@test.com' });
    const { agent: agentB } = await loginAs({ email: 'b@test.com' });

    await agentA.post(`${API}/listings`).send(validListing).expect(201);
    await agentA
      .post(`${API}/listings`)
      .send({ ...validListing, title: 'Second listing A' })
      .expect(201);
    await agentB
      .post(`${API}/listings`)
      .send({ ...validListing, title: 'Listing by B' })
      .expect(201);

    const res = await agentA.get(`${API}/listings/my-listings`).expect(200);
    assert.equal(res.body.data.listings.length, 2);
    // None of user A's listings should be the one created by user B
    res.body.data.listings.forEach((l) => assert.notEqual(l.title, 'Listing by B'));
  });

  it('unauthenticated request returns 401', async () => {
    await request(app).get(`${API}/listings/my-listings`).expect(401);
  });

  it('includes own inactive listings', async () => {
    const { agent } = await loginAs();
    const create = await agent.post(`${API}/listings`).send(validListing).expect(201);
    const id = create.body.data.listing.id;
    await agent.put(`${API}/listings/${id}`).send({ status: 'inactive' }).expect(200);

    const res = await agent.get(`${API}/listings/my-listings`).expect(200);
    assert.ok(res.body.data.listings.some((l) => l.status === 'inactive'));
  });
});
