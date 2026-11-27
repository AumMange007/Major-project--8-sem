import { Listing } from "../models/Listing.js";
import { AppError } from "../utils/AppError.js";

// ── Helpers ──────────────────────────────────────────

function isOwner(listing, userId) {
  const sellerId = listing.seller?._id ?? listing.seller;
  return String(sellerId) === String(userId);
}

function isAdmin(user) {
  return user?.role === "admin";
}

function buildSort(sort) {
  switch (sort) {
    case "oldest":
      return { createdAt: 1 };
    case "price_asc":
      return { price: 1, createdAt: -1 };
    case "price_desc":
      return { price: -1, createdAt: -1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
}

// ── Create listing ───────────────────────────────────

export async function createListing(data, sellerId) {
  const { seller: _ignored, ...safeData } = data;

  const listing = await Listing.create({
    ...safeData,
    seller: sellerId,
  });

  return listing;
}

// ── Public marketplace browsing ──────────────────────

export async function getListings(query) {
  const {
    keyword,
    category,
    locality,
    city,
    minPrice,
    maxPrice,
    sort,
    page,
    limit,
  } = query;

  const filter = {
    status: "active",
    moderationHidden: { $ne: true },
  };

  if (keyword) {
    filter.$text = { $search: keyword };
  }

  if (category) filter.category = category;

  if (locality) {
    filter.locality = new RegExp(
      locality.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
  }

  if (city) {
    filter.city = new RegExp(city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};

    if (minPrice !== undefined) {
      filter.price.$gte = minPrice;
    }

    if (maxPrice !== undefined) {
      filter.price.$lte = maxPrice;
    }
  }

  const sortObj = buildSort(sort);
  const skip = (page - 1) * limit;

  const [total, listings] = await Promise.all([
    Listing.countDocuments(filter),

    Listing.find(filter)
      .select(
        "title category price priceType locality city images status createdAt",
      )
      .sort(sortObj)
      .skip(skip)
      .limit(limit),
  ]);

  return {
    listings,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
    },
  };
}

// ── Listing details — authentication required ────────

export async function getListingById(id, requestingUser = null) {
  if (!requestingUser) {
    throw new AppError(
      "Please sign in to view listing details",
      401,
      "UNAUTHORIZED",
    );
  }

  const listing = await Listing.findById(id).populate(
    "seller",
    "name profileImage phone",
  );

  if (!listing) {
    throw new AppError("Listing not found", 404, "NOT_FOUND");
  }

  const canSeeAll =
    isAdmin(requestingUser) || isOwner(listing, requestingUser._id);

  if (!canSeeAll && (listing.status !== "active" || listing.moderationHidden)) {
    throw new AppError("Listing not found", 404, "NOT_FOUND");
  }

  return listing;
}

// ── Update listing ───────────────────────────────────

export async function updateListing(id, data, requestingUser) {
  const listing = await Listing.findById(id);

  if (!listing) {
    throw new AppError("Listing not found", 404, "NOT_FOUND");
  }

  if (!isAdmin(requestingUser) && !isOwner(listing, requestingUser._id)) {
    throw new AppError(
      "You do not have permission to edit this listing",
      403,
      "FORBIDDEN",
    );
  }

  if (listing.moderationHidden && !isAdmin(requestingUser)) {
    if (data.status === "active" || data.moderationHidden === false) {
      throw new AppError(
        "This listing has been hidden by an admin. You cannot reactivate it.",
        403,
        "FORBIDDEN",
      );
    }
  }

  const { seller: _ignored, moderationHidden: _mh, ...safeData } = data;

  const finalData = isAdmin(requestingUser)
    ? {
        ...safeData,
        ...(data.moderationHidden !== undefined && {
          moderationHidden: data.moderationHidden,
        }),
      }
    : safeData;

  Object.assign(listing, finalData);

  await listing.save();

  return listing;
}

// ── Delete listing ───────────────────────────────────

export async function deleteListing(id, requestingUser) {
  const listing = await Listing.findById(id);

  if (!listing) {
    throw new AppError("Listing not found", 404, "NOT_FOUND");
  }

  if (!isAdmin(requestingUser) && !isOwner(listing, requestingUser._id)) {
    throw new AppError(
      "You do not have permission to delete this listing",
      403,
      "FORBIDDEN",
    );
  }

  if (Array.isArray(listing.images) && listing.images.length > 0) {
    const { deleteImageByPublicId } = await import("./cloudinary.service.js");

    await Promise.allSettled(
      listing.images
        .filter((img) => img.publicId && img.publicId !== "legacy")
        .map((img) => deleteImageByPublicId(img.publicId)),
    );
  }

  await listing.deleteOne();
}

// ── My listings ──────────────────────────────────────

export async function getMyListings(sellerId, query) {
  const { sort, page, limit, category, status } = query;

  const filter = {
    seller: sellerId,
  };

  if (category) filter.category = category;
  if (status) filter.status = status;

  const sortObj = buildSort(sort);
  const skip = (page - 1) * limit;

  const [total, listings] = await Promise.all([
    Listing.countDocuments(filter),

    Listing.find(filter).sort(sortObj).skip(skip).limit(limit),
  ]);

  return {
    listings,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
    },
  };
}

// ── Upload listing images ─────────────────────────────

export async function addListingImages(listingId, files, requestingUser) {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    throw new AppError("Listing not found", 404, "NOT_FOUND");
  }

  if (!isAdmin(requestingUser) && !isOwner(listing, requestingUser._id)) {
    throw new AppError(
      "You do not have permission to upload images for this listing",
      403,
      "FORBIDDEN",
    );
  }

  const currentCount = listing.images?.length || 0;

  if (currentCount + files.length > 10) {
    throw new AppError(
      `Cannot upload ${files.length} images. Listing currently has ${currentCount} images and the maximum limit is 10.`,
      400,
      "IMAGE_LIMIT_EXCEEDED",
    );
  }

  const { cloudinaryService } = await import("./cloudinary.service.js");

  const uploadedAssets = [];

  try {
    for (const file of files) {
      const asset = await cloudinaryService.uploadImageBuffer(file.buffer);

      uploadedAssets.push(asset);
    }

    for (const asset of uploadedAssets) {
      listing.images.push({
        url: asset.url,
        publicId: asset.publicId,
      });
    }

    await listing.save();

    return listing;
  } catch (error) {
    if (uploadedAssets.length > 0) {
      await Promise.allSettled(
        uploadedAssets.map((asset) =>
          cloudinaryService.deleteImageByPublicId(asset.publicId),
        ),
      );
    }

    throw error;
  }
}

// ── Remove listing image ──────────────────────────────

export async function removeListingImage(listingId, imageId, requestingUser) {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    throw new AppError("Listing not found", 404, "NOT_FOUND");
  }

  if (!isAdmin(requestingUser) && !isOwner(listing, requestingUser._id)) {
    throw new AppError(
      "You do not have permission to delete images for this listing",
      403,
      "FORBIDDEN",
    );
  }

  const imageIndex = listing.images.findIndex(
    (img) =>
      String(img._id) === String(imageId) || String(img.id) === String(imageId),
  );

  if (imageIndex === -1) {
    throw new AppError(
      "Image not found in this listing",
      404,
      "IMAGE_NOT_FOUND",
    );
  }

  const imageToDelete = listing.images[imageIndex];

  const { cloudinaryService } = await import("./cloudinary.service.js");

  if (imageToDelete.publicId && imageToDelete.publicId !== "legacy") {
    try {
      await cloudinaryService.deleteImageByPublicId(imageToDelete.publicId);
    } catch (err) {
      console.warn(
        `Cloudinary deletion warning for [${imageToDelete.publicId}]:`,
        err.message,
      );
    }
  }

  listing.images.splice(imageIndex, 1);

  await listing.save();

  return listing;
}
