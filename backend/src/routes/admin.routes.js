import { Router } from 'express';
import { overview, getStats, listListings, hideListing, unhideListing, listUsers, suspendUser, reactivateUser } from '../controllers/admin.controller.js';
import { authorize, protect } from '../middleware/auth.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect, authorize(ROLES.ADMIN)); // everything below is admin-only
router.get('/overview', overview);
router.get('/stats', getStats);
router.get('/listings', listListings);
router.patch('/listings/:id/hide', hideListing);
router.patch('/listings/:id/unhide', unhideListing);
router.get('/users', listUsers);
router.patch('/users/:id/suspend', suspendUser);
router.patch('/users/:id/reactivate', reactivateUser);

export default router;
