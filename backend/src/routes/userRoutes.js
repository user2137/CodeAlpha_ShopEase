import { Router } from 'express';
import { getCurrentUser, updateCurrentUser } from '../controllers/userController.js';
import { verifyFirebaseToken } from '../middleware/authMiddleware.js';
import { validateUserProfileUpdate } from '../middleware/validateRequest.js';

const router = Router();

// All /api/users routes require a verified Firebase ID token
router.use(verifyFirebaseToken);

router.get('/me', getCurrentUser);
router.put('/me', validateUserProfileUpdate, updateCurrentUser);

export default router;
