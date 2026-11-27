import { Router } from "express";
import {
  createListingHandler,
  deleteListingHandler,
  deleteListingImageHandler,
  getListing,
  listListings,
  myListings,
  updateListingHandler,
  uploadListingImagesHandler,
} from "../controllers/listing.controller.js";

import { protect } from "../middleware/auth.js";
import { uploadListingImagesMiddleware } from "../middleware/listingUpload.js";
import { validate } from "../middleware/validate.js";
import { validateQuery } from "../middleware/validateQuery.js";

import {
  createListingSchema,
  listingQuerySchema,
  updateListingSchema,
} from "../validators/listing.validator.js";

const router = Router();

// Public marketplace browsing
router.get("/", validateQuery(listingQuerySchema), listListings);

// Authenticated user's listings
router.get(
  "/my-listings",
  protect,
  validateQuery(listingQuerySchema),
  myListings,
);

// Create listing
router.post("/", protect, validate(createListingSchema), createListingHandler);

// Listing details — authentication required
router.get("/:id", protect, getListing);

// Update listing
router.put(
  "/:id",
  protect,
  validate(updateListingSchema),
  updateListingHandler,
);

// Delete listing
router.delete("/:id", protect, deleteListingHandler);

// Upload listing images
router.post(
  "/:id/images",
  protect,
  uploadListingImagesMiddleware,
  uploadListingImagesHandler,
);

// Delete listing image
router.delete("/:id/images/:imageId", protect, deleteListingImageHandler);

export default router;
