"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import EmptyState from "@/components/ui/EmptyState";
import {
  subscribeToStudents,
  subscribeToRegisteredStudents,
  subscribeToAllAttendance,
} from "@/lib/firestore";
import { attendancePercentage } from "@/lib/attendanceStats";
import type { StudentRecord, AttendanceRecord } from "@/types";

export default function StudentsPage() {
  return (
    <RoleGuard allowedRoles={["teacher"]}>
      <StudentsContent />
    </RoleGuard>
  );
}

function StudentsContent() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

 useEffect(() => {
  let teacherAddedStudents: StudentRecord[] = [];
  let registeredStudents: StudentRecord[] = [];

  const updateStudents = () => {
    const merged = [...teacherAddedStudents];

    registeredStudents.forEach((registered) => {
      // If the student was already added by the teacher using
      // the same email, don't show them twice.
      const existingIndex = merged.findIndex(
        (student) =>
          student.email.toLowerCase() === registered.email.toLowerCase()
      );

      if (existingIndex !== -1) {
        // The student has now registered, so use the real
        // Firebase user record and mark them active.
        merged[existingIndex] = registered;
      } else {
        merged.push(registered);
      }
    });

    setStudents(merged);
  };

  const unsubTeacherAdded = subscribeToStudents((records) => {
    teacherAddedStudents = records;
    updateStudents();
  });

  const unsubRegistered = subscribeToRegisteredStudents((records) => {
    registeredStudents = records;
    updateStudents();
  });

  const unsubAttendance = subscribeToAllAttendance(setAttendance);

  return () => {
    unsubTeacherAdded();
    unsubRegistered();
    unsubAttendance();
  };
}, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Students</h1>
          <p className="text-sm text-slate-500 mt-1">All registered students and their attendance.</p>
        </div>
        <Link
          href="/students/add"
          className="inline-flex items-center gap-2 rounded-full text-white text-sm font-semibold px-5 py-2.5 self-start"
          style={{ background: "var(--gradient-brand)" }}
        >
          <UserPlus size={16} />
          Add Student
        </Link>
      </div>

      {students.length === 0 ? (
        <EmptyState message="No students found." />
      ) : (
        <div className="rounded-2xl bg-white border border-slate-100 shadow-[var(--shadow-soft)] overflow-hidden overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Attendance %</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => {
                const studentAttendance = attendance.filter((a) => a.studentId === s.id);
                const pct = attendancePercentage(studentAttendance);
                return (
                  <tr key={s.id} className="border-t border-slate-100">
                    <td className="px-5 py-3 text-slate-800 font-medium">{s.name}</td>
                    <td className="px-5 py-3 text-slate-600">{s.email}</td>
                    <td className="px-5 py-3 text-slate-700">{pct}%</td>
                    <td className="px-5 py-3">
                      <StatusPill status={s.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: StudentRecord["status"] }) {
  const styles: Record<StudentRecord["status"], string> = {
    active: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
    pending: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
    inactive: "bg-slate-100 text-slate-500",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}
