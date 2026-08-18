"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { useAuth } from "@/context/AuthContext";
import EmptyState from "@/components/ui/EmptyState";
import LeaveStatusBadge from "@/components/ui/LeaveStatusBadge";
import { subscribeToStudentLeaveRequests, submitLeaveRequest } from "@/lib/firestore";
import { leaveSchema, type LeaveFormValues } from "@/schemas/formSchemas";
import type { LeaveRequest } from "@/types";

export default function LeavePage() {
  return (
    <RoleGuard allowedRoles={["student"]}>
      <LeaveContent />
    </RoleGuard>
  );
}

function LeaveContent() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    const unsub = subscribeToStudentLeaveRequests(profile.uid, setRequests);
    return unsub;
  }, [profile]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeaveFormValues>({ resolver: zodResolver(leaveSchema) });

  async function onSubmit(values: LeaveFormValues) {
    if (!profile) return;
    setFormError(null);
    setFormSuccess(null);
    try {
      await submitLeaveRequest(profile.uid, profile.name, values.type, values.startDate, values.endDate, values.reason);
      setFormSuccess("Leave request submitted.");
      reset();
    } catch {
      setFormError("Unable to submit your request. Please try again.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Ask Leave</h1>
        <p className="text-sm text-slate-500 mt-1">Submit a leave request and track its status.</p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-100 p-5 shadow-[var(--shadow-soft)]">
        <h2 className="font-semibold text-slate-900 mb-4">New Request</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Leave Type</label>
              <select
                defaultValue=""
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[var(--color-purple-500)]"
                {...register("type")}
              >
                <option value="" disabled>Select type</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Personal Leave">Personal Leave</option>
                <option value="Emergency Leave">Emergency Leave</option>
              </select>
              {errors.type && <p className="text-xs text-red-500">{errors.type.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Start Date</label>
              <input
                type="date"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[var(--color-purple-500)]"
                {...register("startDate")}
              />
              {errors.startDate && <p className="text-xs text-red-500">{errors.startDate.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">End Date</label>
              <input
                type="date"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[var(--color-purple-500)]"
                {...register("endDate")}
              />
              {errors.endDate && <p className="text-xs text-red-500">{errors.endDate.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Reason</label>
            <textarea
              rows={3}
              placeholder="Briefly explain your reason for leave"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[var(--color-purple-500)] resize-none"
              {...register("reason")}
            />
            {errors.reason && <p className="text-xs text-red-500">{errors.reason.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-full text-white text-sm font-semibold px-6 py-2.5 disabled:opacity-60"
            style={{ background: "var(--gradient-brand)" }}
          >
            {isSubmitting && <Loader2 size={15} className="animate-spin" />}
            {isSubmitting ? "Submitting…" : "Submit Request"}
          </button>
          {formError && <p className="text-xs text-red-500">{formError}</p>}
          {formSuccess && <p className="text-xs text-emerald-600">{formSuccess}</p>}
        </form>
      </div>

      <div className="rounded-2xl bg-white border border-slate-100 shadow-[var(--shadow-soft)] overflow-hidden">
        <h2 className="font-semibold text-slate-900 px-5 pt-5 pb-3">My Requests</h2>
        {requests.length === 0 ? (
          <div className="px-5 pb-5">
            <EmptyState message="No pending leave requests." />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Dates</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="px-5 py-3 text-slate-700">{r.type}</td>
                  <td className="px-5 py-3 text-slate-700">{r.startDate} → {r.endDate}</td>
                  <td className="px-5 py-3">
                    <LeaveStatusBadge status={r.status} />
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
