"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, CalendarX, ClipboardCheck, Clock, Users, TrendingUp } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import StatCard from "@/components/ui/StatCard";
import AttendancePieChart from "@/components/charts/AttendancePieChart";
import MonthlyAttendanceChart from "@/components/charts/MonthlyAttendanceChart";
import {
  subscribeToStudentAttendance,
  subscribeToAllAttendance,
  subscribeToStudentLeaveRequests,
  subscribeToPendingLeaveRequests,
  subscribeToStudents,
  subscribeToRegisteredStudents,
} from "@/lib/firestore";
import { attendancePercentage, countByStatus, toMonthlyPoints } from "@/lib/attendanceStats";
import type { AttendanceRecord, LeaveRequest, StudentRecord } from "@/types";

export default function DashboardOverviewPage() {
  const { profile } = useAuth();

  if (!profile) return null;

  return profile.role === "student" ? (
    <StudentOverview studentId={profile.uid} />
  ) : (
    <TeacherOverview />
  );
}

// ---------------------------------------------------------------------------
// STUDENT OVERVIEW
// ---------------------------------------------------------------------------
function StudentOverview({ studentId }: { studentId: string }) {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leave, setLeave] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    const unsubA = subscribeToStudentAttendance(studentId, setAttendance);
    const unsubL = subscribeToStudentLeaveRequests(studentId, setLeave);
    return () => {
      unsubA();
      unsubL();
    };
  }, [studentId]);

  const { present, absent } = countByStatus(attendance);
  const percentage = attendancePercentage(attendance);
  const pendingLeave = leave.filter((l) => l.status === "pending").length;
  const approvedLeave = leave.filter((l) => l.status === "approved").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
        <p className="text-sm text-slate-500 mt-1">Your attendance and leave summary.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Attendance %" value={`${percentage}%`} icon={TrendingUp} tone="brand" />
        <StatCard label="Present Days" value={present} icon={CalendarCheck} tone="success" />
        <StatCard label="Absent Days" value={absent} icon={CalendarX} tone="danger" />
        <StatCard label="Pending Leave" value={pendingLeave} icon={Clock} tone="warning" />
        <StatCard label="Approved Leave" value={approvedLeave} icon={ClipboardCheck} tone="success" />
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
    </div>
  );
}

// ---------------------------------------------------------------------------
// TEACHER OVERVIEW
// ---------------------------------------------------------------------------
function TeacherOverview() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [pendingLeave, setPendingLeave] = useState<LeaveRequest[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);

  useEffect(() => {
  let teacherAddedStudents: StudentRecord[] = [];
  let registeredStudents: StudentRecord[] = [];

  const updateStudents = () => {
    const merged = [...teacherAddedStudents];

    registeredStudents.forEach((registered) => {
      const existingIndex = merged.findIndex(
        (student) =>
          student.email.toLowerCase() === registered.email.toLowerCase()
      );

      if (existingIndex !== -1) {
        merged[existingIndex] = registered;
      } else {
        merged.push(registered);
      }
    });

    setStudents(merged);
  };

  const unsubA = subscribeToAllAttendance(setAttendance);
  const unsubL = subscribeToPendingLeaveRequests(setPendingLeave);

  const unsubTeacherAdded = subscribeToStudents((records) => {
    teacherAddedStudents = records;
    updateStudents();
  });

  const unsubRegistered = subscribeToRegisteredStudents((records) => {
    registeredStudents = records;
    updateStudents();
  });

  return () => {
    unsubA();
    unsubL();
    unsubTeacherAdded();
    unsubRegistered();
  };
}, []);

  const today = new Date().toISOString().slice(0, 10);
  const todayRecords = attendance.filter((r) => r.date === today);
  const { present: todayPresent } = countByStatus(todayRecords);
  const percentage = attendancePercentage(attendance);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
        <p className="text-sm text-slate-500 mt-1">Class-wide attendance and pending approvals.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={students.length} icon={Users} tone="brand" />
        <StatCard label="Present Today" value={todayPresent} icon={CalendarCheck} tone="success" />
        <StatCard label="Pending Leave" value={pendingLeave.length} icon={Clock} tone="warning" />
        <StatCard label="Overall Attendance %" value={`${percentage}%`} icon={TrendingUp} tone="brand" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-[var(--shadow-soft)]">
          <h2 className="font-semibold text-slate-900 mb-2">Present vs Absent (All Students)</h2>
          <AttendancePieChart present={countByStatus(attendance).present} absent={countByStatus(attendance).absent} />
        </div>
        <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-[var(--shadow-soft)]">
          <h2 className="font-semibold text-slate-900 mb-2">Monthly Attendance</h2>
          <MonthlyAttendanceChart data={toMonthlyPoints(attendance)} />
        </div>
      </div>
    </div>
  );
}
