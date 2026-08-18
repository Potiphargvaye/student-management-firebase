"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  sendEmailVerification,
  type User,
} from "firebase/auth";
import { auth, googleProvider, appleProvider } from "../firebase/config";
import { createUserProfile, getUserProfile } from "../lib/firestore";
import { getAuthErrorMessage } from "../lib/firebaseErrors";
import type { UserProfile, UserRole } from "../types";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithApple: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Default role assigned to first-time Google/Apple sign-ins, since those
// providers have no role dropdown. They land as "student" and a teacher/
// admin can adjust this later via Firestore directly (see README).
const DEFAULT_SOCIAL_ROLE: UserRole = "student";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        const existingProfile = await getUserProfile(firebaseUser.uid);
        if (existingProfile) {
          setProfile(existingProfile);
        } else {
          // Social sign-in with no Firestore profile yet — create one.
          await createUserProfile(
            firebaseUser.uid,
            firebaseUser.displayName ?? "New User",
            firebaseUser.email ?? "",
            DEFAULT_SOCIAL_ROLE
          );
          setProfile(await getUserProfile(firebaseUser.uid));
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  async function login(email: string, password: string) {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }

  async function register(name: string, email: string, password: string, role: UserRole) {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      await createUserProfile(credential.user.uid, name, email, role);
      setProfile(await getUserProfile(credential.user.uid));

      // Best-effort — do not block registration if this fails or isn't
      // configured yet (see README for enabling email verification).
      try {
        await sendEmailVerification(credential.user);
      } catch {
        // Non-fatal.
      }
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }

  async function loginWithGoogle() {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }

  async function loginWithApple() {
    try {
      await signInWithPopup(auth, appleProvider);
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }

  async function logout() {
    try {
      await signOut(auth);
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        loginWithGoogle,
        loginWithApple,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
