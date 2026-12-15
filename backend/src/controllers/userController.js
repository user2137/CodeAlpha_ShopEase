import { FieldValue } from 'firebase-admin/firestore';
import {
  getDb,
  getFirebaseInitError,
  isFirebaseConfigured,
} from '../config/firebase.js';
import { AppError } from '../middleware/errorHandler.js';

const USERS_COLLECTION = 'users';

function ensureDb() {
  if (!isFirebaseConfigured()) {
    throw new AppError(
      getFirebaseInitError() || 'Database service is not configured.',
      503
    );
  }
  return getDb();
}

export async function getCurrentUser(req, res, next) {
  try {
    const db = ensureDb();
    const { uid, email, displayName } = req.user;

    const userRef = db.collection(USERS_COLLECTION).doc(uid);
    const snapshot = await userRef.get();

    if (!snapshot.exists) {
      const newProfile = {
        uid,
        email: email || '',
        displayName: displayName || email?.split('@')[0] || 'ShopEase User',
        role: 'customer',
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      };
      await userRef.set(newProfile);

      const created = await userRef.get();
      return res.status(200).json({
        success: true,
        data: created.data(),
      });
    }

    res.status(200).json({
      success: true,
      data: snapshot.data(),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateCurrentUser(req, res, next) {
  try {
    const db = ensureDb();
    const { uid, email } = req.user;
    const { displayName } = req.body;

    const userRef = db.collection(USERS_COLLECTION).doc(uid);
    const snapshot = await userRef.get();

    const updates = {
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (displayName !== undefined) {
      updates.displayName = displayName.trim();
    }

    if (!snapshot.exists) {
      await userRef.set({
        uid,
        email: email || '',
        displayName: updates.displayName || email?.split('@')[0] || 'ShopEase User',
        role: 'customer',
        createdAt: FieldValue.serverTimestamp(),
        ...updates,
      });
    } else {
      await userRef.update(updates);
    }

    const updated = await userRef.get();
    res.status(200).json({
      success: true,
      data: updated.data(),
    });
  } catch (err) {
    next(err);
  }
}
