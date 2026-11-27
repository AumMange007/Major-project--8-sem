import multer from 'multer';
import { AppError } from '../utils/AppError.js';

// Allowed MIME types
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

// In-memory upload storage so files aren't kept on disk
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 5,                  // Maximum 5 images per upload batch
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new AppError('Images must be JPEG, PNG or WebP format only', 400, 'INVALID_FILE_TYPE'),
      );
    }
    cb(null, true);
  },
});

/**
 * Checks magic numbers / file signatures:
 * - JPEG: FF D8 FF
 * - PNG:  89 50 4E 47 0D 0A 1A 0A
 * - WebP: RIFF .... WEBP
 */
function matchesImageSignature(buf, mimetype) {
  if (!buf || buf.length < 12) return false;

  if (mimetype === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimetype === 'image/png') {
    return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (mimetype === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

/**
 * Middleware that inspects every file in req.files and verifies its real content signature.
 */
function verifyFileSignatures(req, _res, next) {
  const files = req.files || [];
  if (!files.length) {
    return next(new AppError('Please provide at least one image file', 400, 'NO_FILES_PROVIDED'));
  }

  for (const file of files) {
    if (!matchesImageSignature(file.buffer, file.mimetype)) {
      return next(
        new AppError(
          `File '${file.originalname || 'upload'}' has an invalid or corrupted image signature`,
          400,
          'INVALID_FILE_SIGNATURE',
        ),
      );
    }
  }

  next();
}

export const uploadListingImagesMiddleware = [
  memoryUpload.array('images', 5),
  verifyFileSignatures,
];
