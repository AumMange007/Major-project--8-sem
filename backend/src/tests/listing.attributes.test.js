/**
 * Integration tests for Listing Category-Specific Attributes.
 *
 * Runner : node:test
 * Client : supertest
 */

import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { env } from '../config/env.js';
import app from '../app.js';
import { Listing } from '../models/Listing.js';
import { User } from '../models/User.js';

const API = '/api/v1';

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

async function loginAs(userData = {}) {
  const defaults = {
    name: 'Attribute Tester',
    email: 'attr_test@example.com',
    phone: '9876543210',
    password: 'Password1',
  };
  const payload = { ...defaults, ...userData };
  const agent = request.agent(app);

  const res = await agent.post(`${API}/auth/register`).send(payload).expect(201);
  return { agent, user: res.body.data.user };
}

describe('Category-specific attributes validation & persistence', () => {
  it('creates a listing with valid Property & Rentals attributes', async () => {
    const { agent } = await loginAs();

    const payload = {
      title: '2 BHK Apartment on Kalawad Road',
      description: 'Modern flat with balcony and high-end fittings.',
      category: 'property-rentals',
      price: 18000,
      priceType: 'monthly',
      locality: 'Kalawad Road',
      attributes: {
        propertyType: 'Apartment',
        bhk: '2 BHK',
        bedrooms: 2,
        bathrooms: 2,
        furnishing: 'Furnished',
        listingPurpose: 'Rent',
        securityDeposit: 36000,
        availableFrom: 'Immediately',
      },
    };

    const res = await agent.post(`${API}/listings`).send(payload).expect(201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.listing.attributes.propertyType, 'Apartment');
    assert.equal(res.body.data.listing.attributes.bhk, '2 BHK');
    assert.equal(res.body.data.listing.attributes.securityDeposit, 36000);
  });

  it('creates a listing with valid Vehicles attributes', async () => {
    const { agent } = await loginAs();

    const payload = {
      title: 'Honda Activa 6G 2021 Mint Condition',
      description: 'Single owner, serviced only at authorized service center.',
      category: 'vehicles',
      price: 65000,
      priceType: 'fixed',
      locality: 'Yagnik Road',
      attributes: {
        make: 'Honda',
        model: 'Activa 6G',
        manufacturingYear: 2021,
        kilometresDriven: 14000,
        fuelType: 'Petrol',
        transmission: 'Automatic',
        ownersCount: 1,
      },
    };

    const res = await agent.post(`${API}/listings`).send(payload).expect(201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.listing.attributes.make, 'Honda');
    assert.equal(res.body.data.listing.attributes.fuelType, 'Petrol');
    assert.equal(res.body.data.listing.attributes.ownersCount, 1);
  });

  it('creates a listing with valid Homemade Food attributes', async () => {
    const { agent } = await loginAs();

    const payload = {
      title: 'Daily Kathiyawadi Tiffin Service',
      description: 'Pure veg home cooked food delivered warm daily.',
      category: 'homemade-food',
      price: 120,
      priceType: 'fixed',
      locality: 'Nana Mava Road',
      attributes: {
        cuisineType: 'Kathiyawadi',
        foodType: 'Veg',
        mealType: 'Lunch',
        pricePerMeal: 120,
        deliveryAvailable: 'Yes',
        preparationType: 'Homemade',
      },
    };

    const res = await agent.post(`${API}/listings`).send(payload).expect(201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.listing.attributes.foodType, 'Veg');
  });

  it('creates a listing with valid Jobs & Gigs attributes', async () => {
    const { agent } = await loginAs();

    const payload = {
      title: 'Retail Store Assistant Needed',
      description: 'Full time store assistant needed for showroom in Rajkot.',
      category: 'jobs-gigs',
      price: 15000,
      priceType: 'monthly',
      locality: '150 Feet Ring Road',
      attributes: {
        jobTitle: 'Store Assistant',
        employmentType: 'Full-time',
        salaryMin: 12000,
        salaryMax: 15000,
        experienceRequired: '0-1 year',
        workplaceType: 'On-site',
      },
    };

    const res = await agent.post(`${API}/listings`).send(payload).expect(201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.listing.attributes.employmentType, 'Full-time');
  });

  it('rejects invalid enum values for category-specific attributes with 422', async () => {
    const { agent } = await loginAs();

    const payload = {
      title: 'Flat with invalid furnishing',
      description: 'Detailed description about this flat in Rajkot.',
      category: 'property-rentals',
      price: 10000,
      priceType: 'monthly',
      locality: 'Amin Marg',
      attributes: {
        furnishing: 'Ultra-Luxury-Invalid-Option',
      },
    };

    const res = await agent.post(`${API}/listings`).send(payload).expect(422);
    assert.equal(res.body.success, false);
    assert.ok(
      res.body.errors.some((e) => e.field.includes('attributes.furnishing')),
      'Should report invalid furnishing attribute error',
    );
  });

  it('allows listings without attributes to be created and updated (backwards compatible)', async () => {
    const { agent } = await loginAs();

    // Listing without attributes
    const payload = {
      title: 'Old listing without attributes',
      description: 'Standard product description without special attributes.',
      category: 'second-hand-products',
      price: 2500,
      priceType: 'fixed',
      locality: 'Mavdi',
    };

    const createRes = await agent.post(`${API}/listings`).send(payload).expect(201);
    assert.equal(createRes.body.success, true);
    const listingId = createRes.body.data.listing.id;

    // Update with category attributes later
    const updateRes = await agent
      .put(`${API}/listings/${listingId}`)
      .send({
        attributes: {
          productType: 'Chair',
          condition: 'Good',
        },
      })
      .expect(200);

    assert.equal(updateRes.body.success, true);
    assert.equal(updateRes.body.data.listing.attributes.condition, 'Good');
  });
});
