import { Router } from 'express';
import { health } from '../controllers/health.controller.js';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import listingRoutes from './listing.routes.js';

const router = Router();

router.get('/health', health);
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/listings', listingRoutes);

export default router;
