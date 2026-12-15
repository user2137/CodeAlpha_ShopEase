import { Router } from 'express';
import { getProductById, getProducts } from '../controllers/productController.js';
import { validateProductId, validateProductQuery } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', validateProductQuery, getProducts);
router.get('/:id', validateProductId, getProductById);

export default router;
