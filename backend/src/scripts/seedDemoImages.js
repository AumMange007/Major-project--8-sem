import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { connectDB, disconnectDB } from "../config/db.js";
import { Listing } from "../models/Listing.js";
import {
  uploadImageBuffer,
  deleteImageByPublicId,
} from "../services/cloudinary.service.js";

const SEED_ID = "serveease-review1-2026";
const IMAGE_PREFIX = "serveease/demo-review1/";
const args = process.argv.slice(2);

const dryRun = args.includes("--dry-run");
const cleanup = args.includes("--cleanup");
const confirmed = args.includes("--confirm");

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../",
);
const imageDir = path.join(root, "demo-images");

function isValidImage(buffer) {
  if (buffer.length < 12 || buffer.length > 5 * 1024 * 1024) {
    return false;
  }

  const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;

  const png = buffer
    .subarray(0, 8)
    .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));

  const webp =
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP";

  return jpeg || png || webp;
}

async function findImage(number) {
  const base = String(number).padStart(2, "0");

  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    const filename = path.join(imageDir, `${base}.${ext}`);

    try {
      const buffer = await fs.readFile(filename);

      if (!isValidImage(buffer)) {
        throw new Error(`Invalid image or file too large: ${filename}`);
      }

      return { filename, buffer };
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }

  return null;
}

async function main() {
  if (cleanup && dryRun) {
    throw new Error("Use --cleanup or --dry-run, not both.");
  }

  if (cleanup && !confirmed) {
    throw new Error("Cleanup requires --cleanup --confirm.");
  }

  // Validate local images before any database changes.
  const files = new Map();

  if (!cleanup) {
    for (let number = 1; number <= 20; number++) {
      const image = await findImage(number);

      if (image) {
        files.set(number, image);
        console.log(`Ready: ${path.basename(image.filename)}`);
      } else {
        console.log(`Missing: ${String(number).padStart(2, "0")}`);
      }
    }

    if (dryRun) {
      console.log(`\n${files.size}/20 images ready.`);
      console.log("No database or Cloudinary changes made.");
      return;
    }

    if (files.size !== 20) {
      throw new Error("All 20 images are required before uploading.");
    }
  }

  await connectDB();

  const listings = await Listing.find({
    "attributes.demoSeed": SEED_ID,
  });

  if (listings.length !== 20) {
    throw new Error(
      `Expected 20 marked demo listings, found ${listings.length}. Aborting.`,
    );
  }

  const byKey = new Map(
    listings.map((listing) => [listing.attributes?.demoKey, listing]),
  );

  if (byKey.size !== 20) {
    throw new Error("Demo listing keys are missing or duplicated.");
  }

  let completed = 0;
  let skipped = 0;

  for (let number = 1; number <= 20; number++) {
    const key = `listing-${String(number).padStart(2, "0")}`;
    const listing = byKey.get(key);

    if (!listing) {
      throw new Error(`Missing demo listing: ${key}`);
    }

    if (cleanup) {
      const owned = listing.images.filter((image) =>
        image.publicId.startsWith(IMAGE_PREFIX),
      );

      for (const image of owned) {
        await deleteImageByPublicId(image.publicId);

        // Persist each successful removal individually.
        listing.images.pull(image._id);
        await listing.save();
        completed++;
      }

      continue;
    }

    // Never overwrite existing listing photos.
    if (listing.images.length > 0) {
      console.log(`Skipped ${key}: already has images`);
      skipped++;
      continue;
    }

    const { buffer } = files.get(number);

    const uploaded = await uploadImageBuffer(buffer, {
      folder: "serveease/demo-review1",
      resource_type: "image",
      overwrite: false,
    });

    try {
      listing.images.push(uploaded);
      await listing.save();
      completed++;

      console.log(`Uploaded ${key}: ${listing.title}`);
    } catch (error) {
      // Avoid leaving an orphaned Cloudinary asset.
      try {
        await deleteImageByPublicId(uploaded.publicId);
      } catch (rollbackError) {
        console.error(
          `Manual Cloudinary cleanup may be needed: ${uploaded.publicId}`,
        );
      }
      throw error;
    }
  }

  console.log(
    cleanup
      ? `Removed ${completed} demo images.`
      : `Uploaded ${completed}, skipped ${skipped}.`,
  );
}

main()
  .catch((error) => {
    console.error("Image seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
