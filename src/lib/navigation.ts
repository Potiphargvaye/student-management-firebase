import type { NavigationItem } from "../types";

// A single source of truth for sidebar links. Sidebar.tsx filters this by
// the authenticated user's role instead of hardcoding two separate navs.
export const NAVIGATION: NavigationItem[] = [
  { label: "Dashboard", href: "/dashboard", roles: ["student", "teacher"], icon: "LayoutDashboard" },
  { label: "Attendance", href: "/attendance", roles: ["student", "teacher"], icon: "CalendarCheck" },
  { label: "Ask Leave", href: "/leave", roles: ["student"], icon: "FileText" },
  { label: "Reports", href: "/reports", roles: ["student"], icon: "BarChart3" },
  { label: "Approvals", href: "/approvals", roles: ["teacher"], icon: "ClipboardCheck" },
  { label: "Students", href: "/students", roles: ["teacher"], icon: "Users" },
  { label: "Add Student", href: "/students/add", roles: ["teacher"], icon: "UserPlus" },
];

export function getNavigationForRole(role: "student" | "teacher"): NavigationItem[] {
  return NAVIGATION.filter((item) => item.roles.includes(role));
}
