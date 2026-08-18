"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck, CalendarX, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import EmptyState from "@/components/ui/EmptyState";
import {
  subscribeToStudentAttendance,
  subscribeToAllAttendance,
  subscribeToStudents,
  subscribeToRegisteredStudents,
  markAttendance,
} from "@/lib/firestore";
import { attendanceSchema, type AttendanceFormValues } from "@/schemas/formSchemas";
import type { AttendanceRecord, StudentRecord } from "@/types";

export default function AttendancePage() {
  const { profile } = useAuth();
  if (!profile) return null;

  return profile.role === "student" ? (
    <StudentAttendance studentId={profile.uid} />
  ) : (
    <TeacherAttendance teacherId={profile.uid} />
  );
}

// ---------------------------------------------------------------------------
// STUDENT VIEW
// ---------------------------------------------------------------------------
function StudentAttendance({ studentId }: { studentId: string }) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToStudentAttendance(studentId, (data) => {
      setRecords(data);
      setLoading(false);
    });
    return unsub;
  }, [studentId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Attendance</h1>
        <p className="text-sm text-slate-500 mt-1">Your attendance history, most recent first.</p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading…</p>
      ) : records.length === 0 ? (
        <EmptyState message="No attendance records found." />
      ) : (
        <div className="rounded-2xl bg-white border border-slate-100 shadow-[var(--shadow-soft)] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="px-5 py-3 text-slate-700">{r.date}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// TEACHER VIEW
// ---------------------------------------------------------------------------
function TeacherAttendance({ teacherId }: { teacherId: string }) {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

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

  const unsubTeacherAdded = subscribeToStudents((records) => {
    teacherAddedStudents = records;
    updateStudents();
  });

  const unsubRegistered = subscribeToRegisteredStudents((records) => {
    registeredStudents = records;
    updateStudents();
  });

  const unsubA = subscribeToAllAttendance(setRecords);

  return () => {
    unsubTeacherAdded();
    unsubRegistered();
    unsubA();
  };
}, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AttendanceFormValues>({ resolver: zodResolver(attendanceSchema) });

  async function onSubmit(values: AttendanceFormValues) {
    setFormError(null);
    setFormSuccess(null);
    const student = students.find((s) => s.id === values.studentId);
    if (!student) {
      setFormError("Please select a valid student.");
      return;
    }
    try {
      await markAttendance(student.id, student.name, values.date, values.status, teacherId);
      setFormSuccess("Attendance recorded.");
      reset();
    } catch {
      setFormError("Unable to record attendance. Please try again.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Attendance</h1>
        <p className="text-sm text-slate-500 mt-1">Mark daily attendance for your students.</p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-[var(--shadow-soft)]">
        <h2 className="font-semibold text-slate-900 mb-4">Mark Attendance</h2>

        {students.length === 0 ? (
          <EmptyState message="No students found. Add a student first." />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end" noValidate>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-slate-700">Student</label>
              <select
                defaultValue=""
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[var(--color-purple-500)]"
                {...register("studentId")}
              >
                <option value="" disabled>Select a student</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              {errors.studentId && <p className="text-xs text-red-500">{errors.studentId.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Date</label>
              <input
                type="date"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[var(--color-purple-500)]"
                {...register("date")}
              />
              {errors.date && <p className="text-xs text-red-500">{errors.date.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select
                defaultValue=""
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[var(--color-purple-500)]"
                {...register("status")}
              >
                <option value="" disabled>Select status</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
              </select>
              {errors.status && <p className="text-xs text-red-500">{errors.status.message}</p>}
            </div>

            <div className="sm:col-span-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-full text-white text-sm font-semibold px-6 py-2.5 disabled:opacity-60"
                style={{ background: "var(--gradient-brand)" }}
              >
                {isSubmitting && <Loader2 size={15} className="animate-spin" />}
                {isSubmitting ? "Saving…" : "Record Attendance"}
              </button>
              {formError && <p className="text-xs text-red-500 mt-2">{formError}</p>}
              {formSuccess && <p className="text-xs text-emerald-600 mt-2">{formSuccess}</p>}
            </div>
          </form>
        )}
      </div>

      <div className="rounded-2xl bg-white border border-slate-100 shadow-[var(--shadow-soft)] overflow-hidden">
        <h2 className="font-semibold text-slate-900 px-5 pt-5 pb-3">Recent Records</h2>
        {records.length === 0 ? (
          <div className="px-5 pb-5">
            <EmptyState message="No attendance records found." />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.slice(0, 20).map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="px-5 py-3 text-slate-700">{r.studentName}</td>
                  <td className="px-5 py-3 text-slate-700">{r.date}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: "present" | "absent" }) {
  const isPresent = status === "present";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        isPresent ? "bg-[var(--color-success-bg)] text-[var(--color-success)]" : "bg-[var(--color-danger-bg)] text-[var(--color-danger)]"
      }`}
    >
      {isPresent ? <CalendarCheck size={12} /> : <CalendarX size={12} />}
      {isPresent ? "Present" : "Absent"}
    </span>
  );
}
