"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import LoadingScreen from "../ui/LoadingScreen";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router]);

  // Wait for Firebase to resolve the session before deciding anything —
  // this is what prevents a flash of protected content (or an incorrect
  // redirect) while onAuthStateChanged is still initializing.
  if (loading || !isAuthenticated) {
    return <LoadingScreen label="Checking your session…" />;
  }

  return <>{children}</>;
}
