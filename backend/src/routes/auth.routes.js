import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimiters.js';
import { uploadProfileImage } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';

const router = Router();

// multipart/form-data (optional photo) -> rate limit -> parse upload -> validate text fields
router.post('/register', registerLimiter, uploadProfileImage, validate(registerSchema), auth.register);
router.post('/login', loginLimiter, validate(loginSchema), auth.login);
router.post('/admin/login', loginLimiter, validate(loginSchema), auth.adminLogin);
router.post('/logout', auth.logout);
router.get('/me', protect, auth.me);

export default router;
