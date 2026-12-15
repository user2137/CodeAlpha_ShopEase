import {
  getDb,
  getFirebaseInitError,
  isFirebaseConfigured,
} from '../config/firebase.js';

export async function getHealth(_req, res) {
  let firestoreStatus = 'not_configured';

  if (isFirebaseConfigured()) {
    try {
      const db = getDb();
      // Lightweight read to verify Firestore connectivity
      await db.collection('products').limit(1).get();
      firestoreStatus = 'connected';
    } catch (err) {
      firestoreStatus = `error: ${err.message}`;
    }
  }

  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'ShopEase API',
    phase: 2,
    firebase: {
      configured: isFirebaseConfigured(),
      firestore: firestoreStatus,
      ...(getFirebaseInitError() ? { note: getFirebaseInitError() } : {}),
    },
    timestamp: new Date().toISOString(),
  });
}
