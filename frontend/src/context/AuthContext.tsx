import {
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, isFirebaseClientConfigured } from '../config/firebase';
import {
  fetchCurrentUserProfile,
  type UserProfile,
} from '../services/api';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseClientConfigured);

  useEffect(() => {
    if (!auth) {
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        try {
          const token = await firebaseUser.getIdToken();
          const syncedProfile = await fetchCurrentUserProfile(token);
          setProfile(syncedProfile);
        } catch {
          setProfile({
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName:
              firebaseUser.displayName ||
              firebaseUser.email?.split('@')[0] ||
              'ShopEase User',
            role: 'customer',
          });
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const register = async (name: string, email: string, password: string) => {
    if (!auth) {
      throw new Error(
        'Firebase Authentication is not configured. Add your VITE_FIREBASE_* keys to frontend/.env.'
      );
    }

    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const trimmedName = name.trim();
    if (trimmedName) {
      await updateProfile(credential.user, { displayName: trimmedName });
    }

    const token = await credential.user.getIdToken(true);
    try {
      const synced = await fetchCurrentUserProfile(token);
      setProfile(synced);
    } catch {
      // Profile will still be available from Firebase Auth state
    }
  };

  const login = async (email: string, password: string) => {
    if (!auth) {
      throw new Error(
        'Firebase Authentication is not configured. Add your VITE_FIREBASE_* keys to frontend/.env.'
      );
    }

    await signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isConfigured: isFirebaseClientConfigured,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
