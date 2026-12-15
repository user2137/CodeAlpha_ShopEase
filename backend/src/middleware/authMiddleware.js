import { getAuth, getFirebaseInitError, isFirebaseConfigured } from '../config/firebase.js';
import { AppError } from './errorHandler.js';

export async function verifyFirebaseToken(req, _res, next) {
  if (!isFirebaseConfigured()) {
    return next(
      new AppError(
        getFirebaseInitError() || 'Authentication service is not configured.',
        503
      )
    );
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Unauthorized: Missing or invalid Authorization header.', 401));
  }

  const idToken = authHeader.split('Bearer ')[1]?.trim();
  if (!idToken) {
    return next(new AppError('Unauthorized: Empty bearer token.', 401));
  }

  try {
    const auth = getAuth();
    const decoded = await auth.verifyIdToken(idToken);

    // Always derive user identity from the verified token, never from req.body/params
    req.user = {
      uid: decoded.uid,
      email: decoded.email || null,
      displayName: decoded.name || null,
    };

    next();
  } catch (err) {
    console.warn('[Auth] Token verification failed:', err.code || err.message);
    return next(new AppError('Unauthorized: Invalid or expired token.', 401));
  }
}
