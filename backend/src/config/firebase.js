import fs from 'node:fs';
import path from 'node:path';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import dotenv from 'dotenv';

dotenv.config();

let firebaseInitialized = false;
let initError = null;

function initializeFirebase() {
  if (getApps().length > 0) {
    firebaseInitialized = true;
    return;
  }

  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH?.trim();

  if (serviceAccountPath) {
    try {
      const resolvedPath = path.resolve(process.cwd(), serviceAccountPath);
      const raw = fs.readFileSync(resolvedPath, 'utf8');
      const serviceAccount = JSON.parse(raw);

      initializeApp({
        credential: cert(serviceAccount),
      });
      firebaseInitialized = true;
      initError = null;
      console.log(
        `[Firebase] Admin SDK initialized from service account file for project: ${serviceAccount.project_id}`
      );
      return;
    } catch (err) {
      initError = `Failed to load FIREBASE_SERVICE_ACCOUNT_PATH (${serviceAccountPath}): ${err.message}`;
      console.error(`[Firebase] ${initError}`);
      return;
    }
  }

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();
  const privateKey = rawPrivateKey
    ?.replace(/^"|"$/g, '')
    .replace(/\\n/g, '\n')
    .trim();

  if (!projectId || !clientEmail || !privateKey) {
    initError =
      'Firebase Admin credentials are not configured in backend/.env. Set FIREBASE_SERVICE_ACCOUNT_PATH or (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY).';
    console.warn(`[Firebase] ${initError}`);
    return;
  }

  try {
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    firebaseInitialized = true;
    initError = null;
    console.log(`[Firebase] Admin SDK initialized for project: ${projectId}`);
  } catch (err) {
    initError = `Failed to initialize Firebase Admin SDK: ${err.message}`;
    console.error(`[Firebase] ${initError}`);
  }
}

initializeFirebase();

export function isFirebaseConfigured() {
  return firebaseInitialized;
}

export function getFirebaseInitError() {
  return initError;
}

export function getDb() {
  if (!firebaseInitialized) {
    return null;
  }
  return getFirestore();
}

export function getAuth() {
  if (!firebaseInitialized) {
    return null;
  }
  return getAdminAuth();
}
