import { ROLES, User } from "../models/User.js";
import { Listing } from "../models/Listing.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";

// Placeholder protected admin endpoint: proves role-based authorization works.
export async function overview(_req, res) {
  const [totalUsers, admins] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: ROLES.ADMIN }),
  ]);
  return sendSuccess(res, { data: { totalUsers, admins } });
}

// New admin endpoints
export async function getStats(_req, res) {
  const [
    totalUsers,
    totalAdmins,
    totalListings,
    activeListings,
    inactiveListings,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: ROLES.ADMIN }),
    Listing.countDocuments(),
    Listing.countDocuments({
      status: "active",
      moderationHidden: { $ne: true },
    }),
    Listing.countDocuments({
      $or: [{ status: { $ne: "active" } }, { moderationHidden: true }],
    }),
  ]);

  const recentListings = await Listing.find({ moderationHidden: { $ne: true } })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("seller", "name");

  const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);

  return sendSuccess(res, {
    data: {
      totalUsers,
      totalAdmins,
      totalListings,
      activeListings,
      inactiveListings,
      recentListings,
      recentUsers,
    },
  });
}

export async function listListings(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const filter = {};
  // allow optional status filter (including hidden)
  if (req.query.status) filter.status = req.query.status;
  if (req.query.moderationHidden !== undefined)
    filter.moderationHidden = req.query.moderationHidden === "true";

  const [total, listings] = await Promise.all([
    Listing.countDocuments(filter),
    Listing.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("seller", "name email"),
  ]);

  return sendSuccess(res, {
    data: {
      listings,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    },
  });
}

export async function hideListing(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError("Listing not found", 404, "NOT_FOUND");
  listing.moderationHidden = true;
  await listing.save();
  return sendSuccess(res, { data: { listing } });
}

export async function unhideListing(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError("Listing not found", 404, "NOT_FOUND");
  listing.moderationHidden = false;
  await listing.save();
  return sendSuccess(res, { data: { listing } });
}

export async function listUsers(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const [total, users] = await Promise.all([
    User.countDocuments(),
    User.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("name email role suspended createdAt"),
  ]);
  // include listing count per user (lightweight aggregation)
  const usersWithCount = await Promise.all(
    users.map(async (u) => {
      const count = await Listing.countDocuments({ seller: u._id });
      return { ...u.toJSON(), listingsCount: count };
    }),
  );
  return sendSuccess(res, {
    data: {
      users: usersWithCount,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    },
  });
}

export async function suspendUser(req, res) {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError("User not found", 404, "NOT_FOUND");
  if (target.role === ROLES.ADMIN)
    throw new AppError("Cannot suspend an admin", 400, "INVALID_OPERATION");
  if (String(target._id) === String(req.user._id))
    throw new AppError(
      "Admins cannot suspend themselves",
      400,
      "INVALID_OPERATION",
    );
  target.suspended = true;
  await target.save();
  return sendSuccess(res, { data: { user: target } });
}

export async function reactivateUser(req, res) {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError("User not found", 404, "NOT_FOUND");
  target.suspended = false;
  await target.save();
  return sendSuccess(res, { data: { user: target } });
}
