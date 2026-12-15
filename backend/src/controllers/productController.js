import {
  getDb,
  getFirebaseInitError,
  isFirebaseConfigured,
} from '../config/firebase.js';
import { AppError } from '../middleware/errorHandler.js';

const PRODUCTS_COLLECTION = 'products';

function ensureDb() {
  if (!isFirebaseConfigured()) {
    throw new AppError(
      getFirebaseInitError() || 'Database service is not configured.',
      503
    );
  }
  return getDb();
}

export async function getProducts(req, res, next) {
  try {
    const db = ensureDb();
    const { category, search } = req.query;

    let queryRef = db.collection(PRODUCTS_COLLECTION);
    if (category && category !== 'All') {
      queryRef = queryRef.where('category', '==', category);
    }

    const snapshot = await queryRef.get();
    let products = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      products = products.filter(
        (p) =>
          p.name?.toLowerCase().includes(term) ||
          p.category?.toLowerCase().includes(term) ||
          p.description?.toLowerCase().includes(term)
      );
    }

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (err) {
    next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const db = ensureDb();
    const { id } = req.params;

    const doc = await db.collection(PRODUCTS_COLLECTION).doc(id).get();

    if (!doc.exists) {
      throw new AppError(`Product not found with id: ${id}`, 404);
    }

    res.status(200).json({
      success: true,
      data: {
        id: doc.id,
        ...doc.data(),
      },
    });
  } catch (err) {
    next(err);
  }
}
