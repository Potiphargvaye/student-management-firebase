"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import LoadingScreen from "../ui/LoadingScreen";
import type { UserRole } from "../../types";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

/**
 * Use inside a page that is already behind ProtectedRoute (via the
 * (dashboard) layout). This adds an extra, role-specific check so a
 * student who manually navigates to /approvals or /students/add is
 * redirected instead of seeing the page.
 *
 * Remember: this is a UI-level guard only. Firestore security rules are
 * the actual enforcement layer — see firestore.rules.
 */
export default function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && profile && !allowedRoles.includes(profile.role)) {
      router.replace("/dashboard");
    }
  }, [loading, profile, allowedRoles, router]);

  if (loading || !profile) {
    return <LoadingScreen label="Loading…" />;
  }

  if (!allowedRoles.includes(profile.role)) {
    return <LoadingScreen label="Redirecting…" />;
  }

  return <>{children}</>;
}
