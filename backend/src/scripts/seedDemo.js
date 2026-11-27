/**
 * ServeEase demo data
 *
 * Run from backend:
 *   node src/scripts/seedDemo.js --dry-run
 *   node src/scripts/seedDemo.js
 *   node src/scripts/seedDemo.js --cleanup --confirm
 *
 * Only records with our exact demo marker are managed.
 */

import crypto from "node:crypto";
import { connectDB, disconnectDB } from "../config/db.js";
import { User } from "../models/User.js";
import { Listing } from "../models/Listing.js";

const SEED_ID = "serveease-review1-2026";
const DEMO_EMAIL = "serveease.demo@example.com";

const dryRun = process.argv.includes("--dry-run");
const cleanup = process.argv.includes("--cleanup");
const confirm = process.argv.includes("--confirm");

const entries = [
  // Property & Rentals
  [
    "2BHK Apartment near Kalawad Road",
    "property-rentals",
    14000,
    "monthly",
    "Kalawad Road",
    "Demo listing: Two-bedroom apartment with living room, kitchen and balcony. Illustrative rental offer for the ServeEase college demonstration.",
  ],
  [
    "1BHK Flat on Raiya Road",
    "property-rentals",
    8500,
    "monthly",
    "Raiya Road",
    "Demo listing: Compact one-bedroom rental flat suitable for a small household. Details and availability are fictional.",
  ],
  [
    "Student PG near University Road",
    "property-rentals",
    5500,
    "monthly",
    "University Road",
    "Demo listing: Student accommodation concept with shared facilities. Pricing is illustrative and no real accommodation is offered.",
  ],
  [
    "Commercial Shop on Gondal Road",
    "property-rentals",
    18000,
    "monthly",
    "Gondal Road",
    "Demo listing: Ground-floor commercial space concept for a small retail business. This is sample data only.",
  ],

  // Second-hand Products
  [
    "Wooden Study Table with Drawers",
    "second-hand-products",
    3200,
    "negotiable",
    "Nana Mava",
    "Demo listing: Pre-owned wooden study table with storage drawers. Condition and availability are fictional.",
  ],
  [
    "Samsung 24-inch Monitor",
    "second-hand-products",
    4800,
    "fixed",
    "150 Feet Ring Road",
    "Demo listing: Used computer monitor suitable for study or office work. Illustrative marketplace advertisement.",
  ],
  [
    "Three-Seater Fabric Sofa",
    "second-hand-products",
    7500,
    "negotiable",
    "Mavdi",
    "Demo listing: Three-seater fabric sofa in a neutral color. Sample product description for testing the marketplace.",
  ],
  [
    "Second-hand Bicycle",
    "second-hand-products",
    2800,
    "negotiable",
    "Race Course",
    "Demo listing: City bicycle intended for everyday commuting. This advertisement is not a real sale offer.",
  ],

  // Homemade Food
  [
    "Homemade Gujarati Lunch Tiffin",
    "homemade-food",
    100,
    "fixed",
    "Bhaktinagar",
    "Demo listing: Gujarati lunch tiffin concept featuring roti, sabzi, dal and rice. No actual food orders are accepted.",
  ],
  [
    "Fresh Thepla and Pickle Pack",
    "homemade-food",
    180,
    "fixed",
    "Amin Marg",
    "Demo listing: Homemade thepla and pickle combo concept. This is sample content, not an active food business.",
  ],
  [
    "Homemade Evening Snacks Box",
    "homemade-food",
    150,
    "fixed",
    "Madhapar",
    "Demo listing: Assorted evening snacks prepared in a home-style format. Sample advertisement for demonstration purposes.",
  ],

  // Local Services
  [
    "Home Electrical Repair Service",
    "local-services",
    350,
    "fixed",
    "Kalawad Road",
    "Demo listing: Residential electrical repair service concept for switches, fans and basic fixtures. No real provider is associated.",
  ],
  [
    "Mathematics Tuition for Classes 8-10",
    "local-services",
    300,
    "hourly",
    "University Road",
    "Demo listing: Mathematics tutoring concept for school students. Tutor identity and availability are fictional.",
  ],
  [
    "Home Deep Cleaning Service",
    "local-services",
    1200,
    "fixed",
    "Raiya Road",
    "Demo listing: Residential deep-cleaning service concept for kitchens and living spaces. Illustrative pricing only.",
  ],

  // Vehicles
  [
    "Honda Activa Scooter 2019",
    "vehicles",
    38000,
    "negotiable",
    "Mavdi",
    "Demo listing: Pre-owned scooter concept for local commuting. Year, condition and price are illustrative.",
  ],
  [
    "Maruti Suzuki Alto 2017",
    "vehicles",
    225000,
    "negotiable",
    "Gondal Road",
    "Demo listing: Used hatchback car concept for testing vehicle listings. No real vehicle is available.",
  ],
  [
    "Hero Splendor Motorcycle 2020",
    "vehicles",
    47000,
    "negotiable",
    "Nana Mava",
    "Demo listing: Commuter motorcycle concept. Vehicle details are fictional and for demonstration only.",
  ],

  // Jobs & Gigs
  [
    "Part-time Shop Assistant",
    "jobs-gigs",
    8000,
    "monthly",
    "Yagnik Road",
    "Demo listing: Part-time retail assistant opportunity concept. This is not an actual job opening.",
  ],
  [
    "Weekend Event Helper",
    "jobs-gigs",
    500,
    "fixed",
    "Race Course",
    "Demo listing: One-day event assistance gig concept. No employer or real vacancy is associated.",
  ],
  [
    "Junior Graphic Design Freelancer",
    "jobs-gigs",
    600,
    "fixed",
    "150 Feet Ring Road",
    "Demo listing: Small graphic-design assignment concept for posters and social media. Illustrative gig only.",
  ],
];

function buildListings(sellerId) {
  return entries.map(
    ([title, category, price, priceType, locality], index) => ({
      title: `[DEMO] ${title}`,
      description: entries[index][5],
      category,
      price,
      priceType,
      locality,
      city: "Rajkot",
      images: [],
      seller: sellerId,
      status: "active",
      moderationHidden: false,
      attributes: {
        demoSeed: SEED_ID,
        demoKey: `listing-${String(index + 1).padStart(2, "0")}`,
      },
    }),
  );
}

async function main() {
  if (dryRun && cleanup) {
    throw new Error("Choose either --dry-run or --cleanup.");
  }

  if (dryRun) {
    console.log(`DRY RUN: ${entries.length} demo listings`);
    entries.forEach((entry, index) => {
      console.log(`${index + 1}. [${entry[1]}] ${entry[0]} - INR ${entry[2]}`);
    });
    console.log("No database connection or writes performed.");
    return;
  }

  if (cleanup && !confirm) {
    throw new Error("Cleanup requires both --cleanup and --confirm.");
  }

  await connectDB();

  if (cleanup) {
    const filter = {
      "attributes.demoSeed": SEED_ID,
    };

    const result = await Listing.deleteMany(filter);
    console.log(`Removed ${result.deletedCount} marked demo listings.`);
    console.log("Demo seller account retained. No other users were deleted.");
    return;
  }

  const existingSeller = await User.findOne({ email: DEMO_EMAIL });

  let seller = existingSeller;

  if (seller) {
    if (seller.role !== "user") {
      throw new Error("Demo email belongs to a non-standard user. Aborting.");
    }

    const otherListings = await Listing.countDocuments({
      seller: seller._id,
      "attributes.demoSeed": { $ne: SEED_ID },
    });

    if (otherListings > 0) {
      throw new Error("Demo account owns non-demo listings. Aborting.");
    }
  } else {
    const password = crypto.randomBytes(32).toString("hex");

    // Required by the existing User schema.
    // This reserved demo phone is synthetic and must never be displayed
    // or used as an actual contact number.
    seller = await User.create({
      name: "ServeEase Demo",
      email: DEMO_EMAIL,
      phone: "+919000000000",
      password,
      role: "user",
    });

    console.log("Created dedicated demo seller.");
  }

  const listings = buildListings(seller._id);

  let created = 0;
  let skipped = 0;

  for (const listing of listings) {
    const filter = {
      seller: seller._id,
      "attributes.demoSeed": SEED_ID,
      "attributes.demoKey": listing.attributes.demoKey,
    };

    const existing = await Listing.findOne(filter);

    if (existing) {
      skipped++;
      continue;
    }

    await Listing.create(listing);
    created++;
  }

  console.log(`Created: ${created}`);
  console.log(`Already existed: ${skipped}`);
  console.log(`Demo dataset: ${SEED_ID}`);
  console.log("No existing listings were updated.");
}

main()
  .catch((error) => {
    console.error("Demo seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
