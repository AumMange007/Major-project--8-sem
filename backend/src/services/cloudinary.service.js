import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

let configured = false;

function ensureConfigured() {
  if (!configured) {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      if (!env.isTest) {
        throw new AppError('Cloudinary is not configured on the server', 500, 'CLOUDINARY_NOT_CONFIGURED');
      }
    }
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

/**
 * Uploads an image buffer directly to Cloudinary.
 *
 * @param {Buffer} buffer - File buffer from multer memory storage
 * @param {object} options - Optional cloudinary upload parameters
 * @returns {Promise<{ url: string, publicId: string }>}
 */
export async function uploadImageBuffer(buffer, options = {}) {
  const client = ensureConfigured();

  return new Promise((resolve, reject) => {
    const uploadStream = client.uploader.upload_stream(
      {
        folder: 'serveease/listings',
        resource_type: 'image',
        ...options,
      },
      (error, result) => {
        if (error) {
          return reject(new AppError('Failed to upload image to cloud storage', 502, 'CLOUDINARY_UPLOAD_ERROR'));
        }
        resolve({
          url: result.secure_url || result.url,
          publicId: result.public_id,
        });
      },
    );

    uploadStream.end(buffer);
  });
}

/**
 * Deletes an image from Cloudinary by its public ID.
 *
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<object>}
 */
export async function deleteImageByPublicId(publicId) {
  const client = ensureConfigured();

  try {
    const result = await client.uploader.destroy(publicId, {
      resource_type: 'image',
      invalidate: true,
    });
    return result;
  } catch (error) {
    console.error(`Failed to delete Cloudinary asset [${publicId}]:`, error);
    throw new AppError('Failed to delete image from cloud storage', 502, 'CLOUDINARY_DELETE_ERROR');
  }
}

export const cloudinaryService = {
  uploadImageBuffer,
  deleteImageByPublicId,
};

export { cloudinary };
