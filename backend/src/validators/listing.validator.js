import { z } from 'zod';
import { CATEGORIES, LISTING_STATUSES, PRICE_TYPES } from '../models/Listing.js';

// ── Reusable field definitions ────────────────────────────────────────────────

const categoryEnum = z.enum(CATEGORIES, {
  error: `Category must be one of: ${CATEGORIES.join(', ')}`,
});

const priceTypeEnum = z.enum(PRICE_TYPES, {
  error: `Price type must be one of: ${PRICE_TYPES.join(', ')}`,
});

const statusEnum = z.enum(LISTING_STATUSES, {
  error: `Status must be one of: ${LISTING_STATUSES.join(', ')}`,
});

// A URL string — permissive enough for http / https; actual cloud URLs vary.
const imageUrl = z
  .string()
  .trim()
  .url('Each image must be a valid URL')
  .max(2048, 'Image URL is too long');

const imageObject = z.object({
  url: imageUrl,
  publicId: z.string().trim().min(1, 'publicId is required'),
});

const imageItem = z.union([imageUrl, imageObject]).transform((val) => {
  if (typeof val === 'string') {
    return { url: val, publicId: 'legacy' };
  }
  return val;
});

// ── Category-Specific Attributes Schemas ──────────────────────────────────────
// Each attribute schema is optional/permissive enough so existing listings
// or listings with partial attributes continue working, while validating types and enums.

export const propertyAttributesSchema = z.object({
  propertyType: z.enum(['Apartment', 'Independent House', 'Villa', 'Commercial', 'Plot / Land', 'Other']).optional(),
  bhk: z.string().trim().max(30).optional(),
  bedrooms: z.coerce.number().int().min(0).max(50).optional(),
  bathrooms: z.coerce.number().int().min(0).max(50).optional(),
  furnishing: z.enum(['Furnished', 'Semi-furnished', 'Unfurnished']).optional(),
  listingPurpose: z.enum(['Rent', 'Sale']).optional(),
  securityDeposit: z.coerce.number().min(0).optional(),
  availableFrom: z.string().trim().max(60).optional(),
}).passthrough();

export const secondHandAttributesSchema = z.object({
  productType: z.string().trim().max(100).optional(),
  brand: z.string().trim().max(100).optional(),
  condition: z.enum(['Like New', 'Good', 'Fair', 'For Parts']).optional(),
  productAge: z.string().trim().max(60).optional(),
  originalPrice: z.coerce.number().min(0).optional(),
  warrantyAvailable: z.boolean().or(z.enum(['Yes', 'No'])).optional(),
}).passthrough();

export const foodAttributesSchema = z.object({
  cuisineType: z.string().trim().max(100).optional(),
  foodType: z.enum(['Veg', 'Non-veg', 'Both']).optional(),
  mealType: z.enum(['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'All Meals']).optional(),
  pricePerMeal: z.coerce.number().min(0).optional(),
  deliveryAvailable: z.boolean().or(z.enum(['Yes', 'No', 'Pickup Only'])).optional(),
  preparationType: z.enum(['Homemade', 'Home kitchen', 'Commercial kitchen']).optional(),
  menuDescription: z.string().trim().max(2000).optional(),
}).passthrough();

export const vehicleAttributesSchema = z.object({
  make: z.string().trim().max(100).optional(),
  model: z.string().trim().max(100).optional(),
  manufacturingYear: z.coerce.number().int().min(1900).max(new Date().getFullYear() + 2).optional(),
  kilometresDriven: z.coerce.number().min(0).optional(),
  fuelType: z.enum(['Petrol', 'Diesel', 'Electric', 'CNG', 'Hybrid']).optional(),
  transmission: z.enum(['Manual', 'Automatic']).optional(),
  ownersCount: z.coerce.number().int().min(0).max(20).optional(),
}).passthrough();

export const serviceAttributesSchema = z.object({
  serviceType: z.string().trim().max(100).optional(),
  experienceYears: z.coerce.number().min(0).max(80).optional(),
  pricingMethod: z.enum(['Fixed', 'Hourly', 'Starting price', 'Custom quote']).optional(),
  availability: z.string().trim().max(100).optional(),
  serviceCoverageArea: z.string().trim().max(200).optional(),
}).passthrough();

export const jobAttributesSchema = z.object({
  jobTitle: z.string().trim().max(120).optional(),
  employmentType: z.enum(['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship']).optional(),
  salaryMin: z.coerce.number().min(0).optional(),
  salaryMax: z.coerce.number().min(0).optional(),
  experienceRequired: z.string().trim().max(100).optional(),
  qualification: z.string().trim().max(150).optional(),
  workplaceType: z.enum(['On-site', 'Remote', 'Hybrid']).optional(),
}).passthrough();

export const CATEGORY_ATTRIBUTES_MAP = {
  'property-rentals': propertyAttributesSchema,
  'second-hand-products': secondHandAttributesSchema,
  'homemade-food': foodAttributesSchema,
  'vehicles': vehicleAttributesSchema,
  'local-services': serviceAttributesSchema,
  'jobs-gigs': jobAttributesSchema,
};

/** Validate category-specific attributes helper */
function validateCategoryAttributes(category, attributes, ctx) {
  if (!attributes || Object.keys(attributes).length === 0) return attributes;
  const schema = CATEGORY_ATTRIBUTES_MAP[category];
  if (!schema) return attributes;

  const result = schema.safeParse(attributes);
  if (!result.success) {
    result.error.issues.forEach((issue) => {
      ctx.addIssue({
        ...issue,
        path: ['attributes', ...issue.path],
      });
    });
  }
  return attributes;
}

// ── Create schema ─────────────────────────────────────────────────────────────
// seller is intentionally absent — it always comes from req.user, never the body.

export const createListingSchema = z
  .object({
    title: z
      .string({ error: 'Title is required' })
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(120, 'Title must be at most 120 characters'),

    description: z
      .string({ error: 'Description is required' })
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(4000, 'Description must be at most 4000 characters'),

    category: categoryEnum,

    price: z
      .number({ error: 'Price must be a number' })
      .min(0, 'Price must be 0 or greater'),

    priceType: priceTypeEnum,

    locality: z
      .string({ error: 'Locality is required' })
      .trim()
      .min(1, 'Locality is required')
      .max(100, 'Locality must be at most 100 characters'),

    city: z
      .string()
      .trim()
      .max(80, 'City must be at most 80 characters')
      .default('Rajkot'),

    images: z
      .array(imageItem)
      .max(10, 'A listing can have at most 10 images')
      .default([]),

    attributes: z.record(z.unknown()).default({}),
  })
  .superRefine((data, ctx) => {
    validateCategoryAttributes(data.category, data.attributes, ctx);
  });

// ── Update schema ─────────────────────────────────────────────────────────────
// All fields optional so callers can send partial patches.
// seller cannot be changed through updates — omitted entirely.

export const updateListingSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(120, 'Title must be at most 120 characters'),

    description: z
      .string()
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(4000, 'Description must be at most 4000 characters'),

    category: categoryEnum,
    price: z.number().min(0, 'Price must be 0 or greater'),
    priceType: priceTypeEnum,

    locality: z
      .string()
      .trim()
      .min(1, 'Locality is required')
      .max(100, 'Locality must be at most 100 characters'),

    city: z
      .string()
      .trim()
      .max(80, 'City must be at most 80 characters'),

    images: z.array(imageItem).max(10, 'A listing can have at most 10 images'),

    attributes: z.record(z.unknown()),

    status: statusEnum,
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  })
  .superRefine((data, ctx) => {
    if (data.category && data.attributes) {
      validateCategoryAttributes(data.category, data.attributes, ctx);
    }
  });

// ── Query / filter schema ─────────────────────────────────────────────────────
// Used to validate GET /listings query parameters.

export const listingQuerySchema = z.object({
  keyword: z.string().trim().max(200).optional(),
  category: categoryEnum.optional(),
  locality: z.string().trim().max(100).optional(),
  city: z.string().trim().max(80).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),

  // sort field: newest | oldest | price_asc | price_desc
  sort: z
    .enum(['newest', 'oldest', 'price_asc', 'price_desc'])
    .default('newest'),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
