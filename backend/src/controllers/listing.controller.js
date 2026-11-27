import {
  createListing,
  addListingImages,
  deleteListing,
  getListingById,
  getListings,
  getMyListings,
  removeListingImage,
  updateListing,
} from '../services/listing.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

// ── Public endpoints ──────────────────────────────────────────────────────────

/** GET /api/v1/listings — public, active listings only */
export async function listListings(req, res) {
  const result = await getListings(req.validatedQuery);
  return sendSuccess(res, { data: result });
}

/** GET /api/v1/listings/:id — public (active only) / owner+admin (any status) */
export async function getListing(req, res) {
  const listing = await getListingById(req.params.id, req.user ?? null);
  return sendSuccess(res, { data: { listing } });
}

// ── Authenticated endpoints ───────────────────────────────────────────────────

/** POST /api/v1/listings — authenticated sellers */
export async function createListingHandler(req, res) {
  const listing = await createListing(req.body, req.user._id);
  return sendSuccess(res, { status: 201, message: 'Listing created successfully', data: { listing } });
}

/** GET /api/v1/listings/my-listings — authenticated user's own listings */
export async function myListings(req, res) {
  const result = await getMyListings(req.user._id, req.validatedQuery);
  return sendSuccess(res, { data: result });
}

/** PUT /api/v1/listings/:id — owner or admin */
export async function updateListingHandler(req, res) {
  const listing = await updateListing(req.params.id, req.body, req.user);
  return sendSuccess(res, { message: 'Listing updated successfully', data: { listing } });
}

/** DELETE /api/v1/listings/:id — owner or admin */
export async function deleteListingHandler(req, res) {
  await deleteListing(req.params.id, req.user);
  return sendSuccess(res, { message: 'Listing deleted successfully' });
}

/** POST /api/v1/listings/:id/images — upload images to listing */
export async function uploadListingImagesHandler(req, res) {
  const listing = await addListingImages(req.params.id, req.files, req.user);
  const jsonListing = listing.toJSON();
  return sendSuccess(res, {
    status: 201,
    message: 'Images uploaded successfully',
    data: { images: jsonListing.images, listing: jsonListing },
  });
}

/** DELETE /api/v1/listings/:id/images/:imageId — remove specific image from listing */
export async function deleteListingImageHandler(req, res) {
  const listing = await removeListingImage(req.params.id, req.params.imageId, req.user);
  const jsonListing = listing.toJSON();
  return sendSuccess(res, {
    message: 'Image deleted successfully',
    data: { images: jsonListing.images, listing: jsonListing },
  });
}
