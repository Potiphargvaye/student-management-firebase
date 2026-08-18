"use client";

import { useEffect, useState } from "react";
import RoleGuard from "@/components/auth/RoleGuard";
import { useAuth } from "@/context/AuthContext";
import StatCard from "@/components/ui/StatCard";
import EmptyState from "@/components/ui/EmptyState";
import AttendancePieChart from "@/components/charts/AttendancePieChart";
import MonthlyAttendanceChart from "@/components/charts/MonthlyAttendanceChart";
import { subscribeToStudentAttendance, subscribeToStudentLeaveRequests } from "@/lib/firestore";
import { attendancePercentage, countByStatus, toMonthlyPoints } from "@/lib/attendanceStats";
import type { AttendanceRecord, LeaveRequest } from "@/types";
import { TrendingUp, ClipboardList } from "lucide-react";

export default function ReportsPage() {
  return (
    <RoleGuard allowedRoles={["student"]}>
      <ReportsContent />
    </RoleGuard>
  );
}

function ReportsContent() {
  const { profile } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leave, setLeave] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    if (!profile) return;
    const unsubA = subscribeToStudentAttendance(profile.uid, setAttendance);
    const unsubL = subscribeToStudentLeaveRequests(profile.uid, setLeave);
    return () => {
      unsubA();
      unsubL();
    };
  }, [profile]);

  const { present, absent } = countByStatus(attendance);
  const percentage = attendancePercentage(attendance);

  const leaveCounts = {
    pending: leave.filter((l) => l.status === "pending").length,
    approved: leave.filter((l) => l.status === "approved").length,
    rejected: leave.filter((l) => l.status === "rejected").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="text-sm text-slate-500 mt-1">Your attendance and leave statistics.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Attendance %" value={`${percentage}%`} icon={TrendingUp} tone="brand" />
        <StatCard label="Pending Requests" value={leaveCounts.pending} icon={ClipboardList} tone="warning" />
        <StatCard label="Approved Requests" value={leaveCounts.approved} icon={ClipboardList} tone="success" />
        <StatCard label="Rejected Requests" value={leaveCounts.rejected} icon={ClipboardList} tone="danger" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-[var(--shadow-soft)]">
          <h2 className="font-semibold text-slate-900 mb-2">Present vs Absent</h2>
          <AttendancePieChart present={present} absent={absent} />
        </div>
        <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-[var(--shadow-soft)]">
          <h2 className="font-semibold text-slate-900 mb-2">Monthly Attendance</h2>
          <MonthlyAttendanceChart data={toMonthlyPoints(attendance)} />
        </div>
      </div>

      {attendance.length === 0 && leave.length === 0 && (
        <EmptyState message="No attendance or leave data available yet." />
      )}
    </div>
  );
}
