import mongoose from 'mongoose';

// ── Closed enum constants ────────────────────────────────────────────────────
// Exported so the validator and tests can import the same source of truth.

export const CATEGORIES = Object.freeze([
  'property-rentals',
  'second-hand-products',
  'homemade-food',
  'local-services',
  'vehicles',
  'jobs-gigs',
]);

export const PRICE_TYPES = Object.freeze([
  'fixed',      // one-time / sale price
  'negotiable', // seller expects bargaining
  'monthly',    // rental per month
  'hourly',     // service / gig rate
  'free',       // give-away / volunteer
]);

export const LISTING_STATUSES = Object.freeze([
  'active',
  'sold',
  'rented',
  'inactive',
]);

// ── Schema ───────────────────────────────────────────────────────────────────

const listingImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    publicId: {
      type: String,
      required: [true, 'Image public ID is required'],
      trim: true,
    },
  },
  {
    _id: true, // gives each image a unique _id for deletion endpoints: /:id/images/:imageId
    timestamps: true,
  },
);

listingImageSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title must be at most 120 characters'],
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [4000, 'Description must be at most 4000 characters'],
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: 'Invalid category' },
    },

    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be 0 or greater'],
    },

    priceType: {
      type: String,
      required: [true, 'Price type is required'],
      enum: { values: PRICE_TYPES, message: 'Invalid price type' },
    },

    locality: {
      type: String,
      required: [true, 'Locality is required'],
      trim: true,
      maxlength: [100, 'Locality must be at most 100 characters'],
    },

    city: {
      type: String,
      trim: true,
      default: 'Rajkot',
      maxlength: [80, 'City must be at most 80 characters'],
    },

    images: {
      type: [listingImageSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: 'A listing can have at most 10 images',
      },
    },

    // Free-form category-specific attributes (e.g. bedrooms, year, cuisine type).
    // Using Mixed keeps the schema flexible across all 6 categories.
    attributes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller is required'],
      index: true,
    },

    status: {
      type: String,
      enum: { values: LISTING_STATUSES, message: 'Invalid status' },
      default: 'active',
    },
    moderationHidden: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true },
);

// ── Indexes ──────────────────────────────────────────────────────────────────

// Most common public browse filter: category + active status
listingSchema.index({ category: 1, status: 1 });

// Hyperlocal: city + locality lookups
listingSchema.index({ city: 1, locality: 1 });

// Feed ordering + status filtering
listingSchema.index({ status: 1, createdAt: -1 });

// Full-text search across title and description.
// Weights: title matches are worth 3x more than description matches.
listingSchema.index(
  { title: 'text', description: 'text' },
  { weights: { title: 3, description: 1 }, name: 'listing_text_search' },
);

// ── toJSON transform ─────────────────────────────────────────────────────────

listingSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    if (Array.isArray(ret.images)) {
      ret.images = ret.images.map((img) => {
        if (!img) return img;
        const id = img.id || (img._id ? String(img._id) : undefined);
        return {
          ...(id && { id }),
          url: img.url,
          publicId: img.publicId,
          ...(img.createdAt && { createdAt: img.createdAt }),
          ...(img.updatedAt && { updatedAt: img.updatedAt }),
        };
      });
    }
    return ret;
  },
});

export const Listing = mongoose.model('Listing', listingSchema);
