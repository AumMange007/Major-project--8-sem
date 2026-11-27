/**
 * Profile photo upload (optional field `profileImage`).
 * Files go to disk with random names (never the user's filename).
 * Checks: declared MIME type, 2 MB size cap, then real file signature.
 *
 * Production note: local disk is wiped on most free hosts. Before deploying,
 * swap this for Cloudinary / S3 (only this file and the service change).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const PROFILE_DIR = path.join(env.uploadRoot, 'profiles');
export const PROFILE_URL_PREFIX = '/uploads/profiles';
fs.mkdirSync(PROFILE_DIR, { recursive: true });

const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, PROFILE_DIR),
    filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`),
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!EXTENSIONS[file.mimetype]) {
      return cb(new AppError('Profile photo must be a JPEG, PNG or WebP image', 400, 'INVALID_FILE_TYPE'));
    }
    return cb(null, true);
  },
});

// MIME types are client-supplied and can be faked; the first bytes cannot.
function matchesSignature(buf, mimetype) {
  if (mimetype === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mimetype === 'image/png') {
    return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (mimetype === 'image/webp') {
    return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  return false;
}

async function verifySignature(req, _res, next) {
  if (!req.file) return next();
  const handle = await fs.promises.open(req.file.path, 'r');
  try {
    const buf = Buffer.alloc(12);
    await handle.read(buf, 0, 12, 0);
    if (!matchesSignature(buf, req.file.mimetype)) {
      // errorHandler deletes req.file from disk for us
      throw new AppError('The uploaded file is not a valid image', 400, 'INVALID_FILE_TYPE');
    }
  } finally {
    await handle.close();
  }
  return next();
}

export const uploadProfileImage = [upload.single('profileImage'), verifySignature];
