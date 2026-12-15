import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
} from '../controllers/orderController.js';
import { verifyFirebaseToken } from '../middleware/authMiddleware.js';
import {
  validateCreateOrder,
  validateOrderId,
} from '../middleware/validateRequest.js';

const router = Router();

// All /api/orders routes require a verified Firebase ID token
router.use(verifyFirebaseToken);

router.post('/', validateCreateOrder, createOrder);
router.get('/', getMyOrders);
router.get('/:id', validateOrderId, getOrderById);

export default router;
