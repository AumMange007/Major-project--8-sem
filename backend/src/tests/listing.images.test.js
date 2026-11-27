/**
 * Integration tests for Listing Image Upload and Deletion (Phase 3).
 *
 * Tests:
 * - Unauthenticated upload rejection (401)
 * - Non-owner upload rejection (403)
 * - Owner upload success (201)
 * - Admin authorization (201)
 * - Invalid file type rejection (400)
 * - Oversized file rejection (400)
 * - Upload count limit rejection (400)
 * - Image deletion authorization (403 for non-owner)
 * - Successful image deletion (200)
 * - Missing image handling (404)
 */

import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { env } from '../config/env.js';
import app from '../app.js';
import { Listing } from '../models/Listing.js';
import { User, ROLES } from '../models/User.js';
import { cloudinaryService } from '../services/cloudinary.service.js';

const API = '/api/v1';

// ── Mock Cloudinary ───────────────────────────────────────────────────────────

let mockUploadCount = 0;
let mockDeleteCount = 0;
let mockUploadFail = false;

// Override Cloudinary service object methods so tests don't require credentials or external calls
cloudinaryService.uploadImageBuffer = async (buffer) => {
  if (mockUploadFail) {
    throw new Error('Mock Cloudinary Upload Failure');
  }
  mockUploadCount++;
  return {
    url: `https://res.cloudinary.com/demo/image/upload/v12345/serveease/listings/mock_img_${mockUploadCount}.jpg`,
    publicId: `serveease/listings/mock_img_${mockUploadCount}`,
  };
};

cloudinaryService.deleteImageByPublicId = async (publicId) => {
  mockDeleteCount++;
  return { result: 'ok', publicId };
};

// ── Test helpers ──────────────────────────────────────────────────────────────

// Minimal valid PNG buffer (8-byte signature + IHDR chunk)
const VALID_PNG_BUFFER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, // PNG magic bytes
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52, // IHDR header
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41,
  0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00,
  0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
  0x42, 0x60, 0x82,
]);

// Minimal valid JPEG buffer (SOI + EOI markers)
const VALID_JPEG_BUFFER = Buffer.concat([
  Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]),
  Buffer.from([0xff, 0xd9]),
]);

async function loginAs(userData = {}) {
  const defaults = {
    name: 'Image Test User',
    email: `test_${Date.now()}_${Math.random().toString(36).substring(7)}@example.com`,
    phone: '9876543210',
    password: 'Password1',
  };
  const payload = { ...defaults, ...userData };

  const agent = request.agent(app);
  const res = await agent.post(`${API}/auth/register`).send(payload).expect(201);
  return { agent, user: res.body.data.user };
}

async function createAdminUser() {
  const email = `admin_${Date.now()}_${Math.random().toString(36).substring(7)}@example.com`;
  const user = await User.create({
    name: 'Admin User',
    email,
    phone: '+919876543210',
    password: 'Password1',
    role: ROLES.ADMIN,
  });

  const agent = request.agent(app);
  await agent
    .post(`${API}/auth/admin/login`)
    .send({ email, password: 'Password1' })
    .expect(200);

  return { agent, user };
}

const baseListingPayload = {
  title: 'Cozy Studio in 150 Feet Ring Road',
  description: 'Furnished studio flat with all amenities included.',
  category: 'property-rentals',
  price: 9000,
  priceType: 'monthly',
  locality: '150 Feet Ring Road',
};

// ── Lifecycle ─────────────────────────────────────────────────────────────────

before(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(env.MONGODB_URI, { dbName: 'serveease_test' });
  }
});

beforeEach(async () => {
  mockUploadCount = 0;
  mockDeleteCount = 0;
  mockUploadFail = false;
  await Listing.deleteMany({});
  await User.deleteMany({});
});

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

// ── Test Suites ───────────────────────────────────────────────────────────────

describe('POST /api/v1/listings/:id/images', () => {
  it('unauthenticated upload is rejected with 401', async () => {
    const { agent } = await loginAs();
    const createRes = await agent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    const res = await request(app)
      .post(`${API}/listings/${listingId}/images`)
      .attach('images', VALID_PNG_BUFFER, 'sample.png')
      .expect(401);

    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'UNAUTHENTICATED');
  });

  it('non-owner cannot upload images to listing (returns 403)', async () => {
    const { agent: ownerAgent } = await loginAs();
    const createRes = await ownerAgent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    const { agent: otherAgent } = await loginAs();
    const res = await otherAgent
      .post(`${API}/listings/${listingId}/images`)
      .attach('images', VALID_PNG_BUFFER, 'sample.png')
      .expect(403);

    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'FORBIDDEN');
  });

  it('owner can upload valid images successfully (201)', async () => {
    const { agent } = await loginAs();
    const createRes = await agent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    const res = await agent
      .post(`${API}/listings/${listingId}/images`)
      .attach('images', VALID_PNG_BUFFER, 'room1.png')
      .attach('images', VALID_JPEG_BUFFER, 'room2.jpg')
      .expect(201);

    assert.equal(res.body.success, true);
    assert.equal(res.body.data.images.length, 2);
    assert.ok(res.body.data.images[0].url.includes('cloudinary.com'));
    assert.ok(res.body.data.images[0].publicId.includes('serveease/listings'));
    assert.ok(res.body.data.images[0].id, 'Image subdocument must have an id');

    // Confirm stored in MongoDB
    const inDb = await Listing.findById(listingId);
    assert.equal(inDb.images.length, 2);
  });

  it('admin can upload images to any listing (201)', async () => {
    const { agent: userAgent } = await loginAs();
    const createRes = await userAgent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    const { agent: adminAgent } = await createAdminUser();

    const res = await adminAgent
      .post(`${API}/listings/${listingId}/images`)
      .attach('images', VALID_PNG_BUFFER, 'admin_upload.png')
      .expect(201);

    assert.equal(res.body.success, true);
    assert.equal(res.body.data.images.length, 1);
  });

  it('rejects unsupported file type (e.g. text/plain or fake extension) with 400', async () => {
    const { agent } = await loginAs();
    const createRes = await agent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    // Disguised text file with .jpg extension
    const fakeImageBuffer = Buffer.from('This is plaintext pretending to be a JPG file');

    const res = await agent
      .post(`${API}/listings/${listingId}/images`)
      .attach('images', fakeImageBuffer, 'fake.jpg')
      .expect(400);

    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'INVALID_FILE_SIGNATURE');
  });

  it('rejects oversized file (> 5 MB) with 400', async () => {
    const { agent } = await loginAs();
    const createRes = await agent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    // Create buffer slightly larger than 5 MB
    const oversizedBuffer = Buffer.alloc(5 * 1024 * 1024 + 100);
    // Add PNG signature so it passes signature filter if size was not checked
    VALID_PNG_BUFFER.copy(oversizedBuffer, 0, 0, 8);

    const res = await agent
      .post(`${API}/listings/${listingId}/images`)
      .attach('images', oversizedBuffer, 'oversized.png')
      .expect(400);

    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'UPLOAD_ERROR');
  });

  it('rejects more than 5 files in a single batch with 400', async () => {
    const { agent } = await loginAs();
    const createRes = await agent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    let req = agent.post(`${API}/listings/${listingId}/images`);
    for (let i = 0; i < 6; i++) {
      req = req.attach('images', VALID_PNG_BUFFER, `pic_${i}.png`);
    }

    const res = await req.expect(400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'UPLOAD_ERROR');
  });

  it('rejects upload exceeding listing maximum total limit of 10 images', async () => {
    const { agent } = await loginAs();
    const createRes = await agent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    // Pre-populate listing with 8 images directly
    const listing = await Listing.findById(listingId);
    for (let i = 0; i < 8; i++) {
      listing.images.push({
        url: `https://res.cloudinary.com/demo/image/upload/sample_${i}.jpg`,
        publicId: `serveease/listings/sample_${i}`,
      });
    }
    await listing.save();

    // Now try to upload 3 more images (8 + 3 = 11 > 10)
    const res = await agent
      .post(`${API}/listings/${listingId}/images`)
      .attach('images', VALID_PNG_BUFFER, 'img1.png')
      .attach('images', VALID_PNG_BUFFER, 'img2.png')
      .attach('images', VALID_PNG_BUFFER, 'img3.png')
      .expect(400);

    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'IMAGE_LIMIT_EXCEEDED');
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('DELETE /api/v1/listings/:id/images/:imageId', () => {
  it('owner can delete an image from their listing', async () => {
    const { agent } = await loginAs();
    const createRes = await agent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    // Upload an image first
    const uploadRes = await agent
      .post(`${API}/listings/${listingId}/images`)
      .attach('images', VALID_PNG_BUFFER, 'to_delete.png')
      .expect(201);

    const imageId = uploadRes.body.data.images[0].id;
    assert.ok(imageId, 'Uploaded image must have an id');

    // Delete image
    const delRes = await agent
      .delete(`${API}/listings/${listingId}/images/${imageId}`)
      .expect(200);

    assert.equal(delRes.body.success, true);
    assert.equal(delRes.body.data.images.length, 0);
    assert.equal(mockDeleteCount, 1);

    // Verify DB updated
    const inDb = await Listing.findById(listingId);
    assert.equal(inDb.images.length, 0);
  });

  it('non-owner cannot delete image from listing (returns 403)', async () => {
    const { agent: ownerAgent } = await loginAs();
    const createRes = await ownerAgent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    const uploadRes = await ownerAgent
      .post(`${API}/listings/${listingId}/images`)
      .attach('images', VALID_PNG_BUFFER, 'owner_img.png')
      .expect(201);
    const imageId = uploadRes.body.data.images[0].id;

    const { agent: otherAgent } = await loginAs();
    const res = await otherAgent
      .delete(`${API}/listings/${listingId}/images/${imageId}`)
      .expect(403);

    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'FORBIDDEN');
  });

  it('admin can delete any image from any listing', async () => {
    const { agent: userAgent } = await loginAs();
    const createRes = await userAgent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    const uploadRes = await userAgent
      .post(`${API}/listings/${listingId}/images`)
      .attach('images', VALID_PNG_BUFFER, 'user_img.png')
      .expect(201);
    const imageId = uploadRes.body.data.images[0].id;

    const { agent: adminAgent } = await createAdminUser();
    const delRes = await adminAgent
      .delete(`${API}/listings/${listingId}/images/${imageId}`)
      .expect(200);

    assert.equal(delRes.body.success, true);
    assert.equal(delRes.body.data.images.length, 0);
  });

  it('returns 404 when image does not exist on listing', async () => {
    const { agent } = await loginAs();
    const createRes = await agent.post(`${API}/listings`).send(baseListingPayload).expect(201);
    const listingId = createRes.body.data.listing.id;

    const nonExistentImageId = new mongoose.Types.ObjectId().toString();
    const res = await agent
      .delete(`${API}/listings/${listingId}/images/${nonExistentImageId}`)
      .expect(404);

    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'IMAGE_NOT_FOUND');
  });
});
