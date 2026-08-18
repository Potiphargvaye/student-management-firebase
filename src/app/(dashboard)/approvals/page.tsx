"use client";

import { useEffect, useState } from "react";
import { Check, X, Loader2 } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { useAuth } from "@/context/AuthContext";
import EmptyState from "@/components/ui/EmptyState";
import { subscribeToPendingLeaveRequests, reviewLeaveRequest } from "@/lib/firestore";
import type { LeaveRequest } from "@/types";

export default function ApprovalsPage() {
  return (
    <RoleGuard allowedRoles={["teacher"]}>
      <ApprovalsContent />
    </RoleGuard>
  );
}

function ApprovalsContent() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToPendingLeaveRequests(setRequests);
    return unsub;
  }, []);

  async function handleReview(requestId: string, status: "approved" | "rejected") {
    if (!profile) return;
    setProcessingId(requestId);
    try {
      await reviewLeaveRequest(requestId, status, profile.uid);
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Approvals</h1>
        <p className="text-sm text-slate-500 mt-1">Review and respond to pending student leave requests.</p>
      </div>

      {requests.length === 0 ? (
        <EmptyState message="No pending leave requests." />
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="rounded-2xl bg-white border border-slate-100 p-5 shadow-[var(--shadow-soft)]">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900">{r.studentName}</p>
                  <p className="text-sm text-slate-500 mt-0.5">{r.type} · {r.startDate} → {r.endDate}</p>
                  <p className="text-sm text-slate-600 mt-2 max-w-xl">{r.reason}</p>
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleReview(r.id, "approved")}
                    disabled={processingId === r.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-success-bg)] text-[var(--color-success)] text-sm font-semibold px-4 py-2 disabled:opacity-60"
                  >
                    {processingId === r.id ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                    Approve
                  </button>
                  <button
                    onClick={() => handleReview(r.id, "rejected")}
                    disabled={processingId === r.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-danger-bg)] text-[var(--color-danger)] text-sm font-semibold px-4 py-2 disabled:opacity-60"
                  >
                    <X size={14} />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
