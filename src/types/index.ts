import type { Timestamp } from "firebase/firestore";

export type UserRole = "student" | "teacher";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Timestamp | null;
}

export type AttendanceStatus = "present" | "absent";

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string; // ISO date, e.g. "2026-08-17"
  status: AttendanceStatus;
  markedBy: string; // teacher uid
  createdAt: Timestamp | null;
}

export type LeaveType = "Sick Leave" | "Personal Leave" | "Emergency Leave";
export type LeaveStatus = "pending" | "approved" | "rejected";

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  createdAt: Timestamp | null;
  reviewedBy?: string | null;
  reviewedAt?: Timestamp | null;
}

export type StudentStatus = "active" | "pending" | "inactive";

export interface StudentRecord {
  id: string;
  name: string;
  email: string;
  status: StudentStatus;
  createdAt: Timestamp | null;
}

export interface NavigationItem {
  label: string;
  href: string;
  roles: UserRole[];
  icon: string; // lucide icon name, resolved in Sidebar
}
