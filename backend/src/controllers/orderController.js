import crypto from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import {
  getDb,
  getFirebaseInitError,
  isFirebaseConfigured,
} from '../config/firebase.js';
import { AppError } from '../middleware/errorHandler.js';

const ORDERS_COLLECTION = 'orders';
const PRODUCTS_COLLECTION = 'products';
const FREE_SHIPPING_THRESHOLD = 999;
const STANDARD_SHIPPING_FEE = 99;

function ensureDb() {
  if (!isFirebaseConfigured()) {
    throw new AppError(
      getFirebaseInitError() || 'Database service is not configured.',
      503
    );
  }
  return getDb();
}

function generateOrderId() {
  const timePart = Date.now().toString(36).toUpperCase();
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ORD-${timePart}-${randPart}`;
}

function serializeOrder(doc) {
  const data = doc.data();
  const createdAtIso =
    data.createdAt && typeof data.createdAt.toDate === 'function'
      ? data.createdAt.toDate().toISOString()
      : null;

  return {
    id: doc.id,
    ...data,
    createdAt: createdAtIso,
  };
}

export async function createOrder(req, res, next) {
  try {
    const db = ensureDb();
    const { uid } = req.user;
    const { items, delivery } = req.body;

    // Merge duplicate productIds if present in request
    const mergedQuantities = new Map();
    for (const item of items) {
      const pid = item.productId.trim();
      const nextQty = (mergedQuantities.get(pid) || 0) + item.quantity;
      if (nextQty > 99) {
        throw new AppError(`Quantity for product ${pid} cannot exceed 99.`, 400);
      }
      mergedQuantities.set(pid, nextQty);
    }

    // Fetch authoritative product records from Firestore & recalculate all prices
    const verifiedItems = [];
    let subtotal = 0;

    for (const [productId, quantity] of mergedQuantities.entries()) {
      const productDoc = await db.collection(PRODUCTS_COLLECTION).doc(productId).get();

      if (!productDoc.exists) {
        throw new AppError(`Product not found or unavailable: ${productId}`, 400);
      }

      const productData = productDoc.data();
      if (productData.available === false || typeof productData.price !== 'number') {
        throw new AppError(`Product is currently unavailable: ${productId}`, 400);
      }

      const unitPrice = Number(productData.price.toFixed(2));
      const lineTotal = Number((unitPrice * quantity).toFixed(2));
      subtotal = Number((subtotal + lineTotal).toFixed(2));

      verifiedItems.push({
        productId,
        name: productData.name,
        price: unitPrice,
        quantity,
        image: productData.image || '',
        lineTotal,
      });
    }

    const shippingFee =
      subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const total = Number((subtotal + shippingFee).toFixed(2));
    const orderId = generateOrderId();

    const orderDocRef = db.collection(ORDERS_COLLECTION).doc(orderId);
    await orderDocRef.set({
      orderId,
      uid,
      items: verifiedItems,
      delivery: {
        fullName: delivery.fullName.trim(),
        phone: delivery.phone.trim(),
        address: delivery.address.trim(),
      },
      subtotal,
      shippingFee,
      total,
      status: 'confirmed',
      createdAt: FieldValue.serverTimestamp(),
    });

    const created = await orderDocRef.get();

    res.status(201).json({
      success: true,
      data: serializeOrder(created),
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const db = ensureDb();
    const { uid } = req.user;

    const snapshot = await db
      .collection(ORDERS_COLLECTION)
      .where('uid', '==', uid)
      .get();

    const orders = snapshot.docs
      .map(serializeOrder)
      .sort((a, b) => {
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tB - tA;
      });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const db = ensureDb();
    const { uid } = req.user;
    const { id } = req.params;

    const doc = await db.collection(ORDERS_COLLECTION).doc(id).get();
    if (!doc.exists) {
      throw new AppError(`Order not found: ${id}`, 404);
    }

    const data = doc.data();
    if (data.uid !== uid) {
      throw new AppError('Forbidden: You do not have access to this order.', 403);
    }

    res.status(200).json({
      success: true,
      data: serializeOrder(doc),
    });
  } catch (err) {
    next(err);
  }
}
