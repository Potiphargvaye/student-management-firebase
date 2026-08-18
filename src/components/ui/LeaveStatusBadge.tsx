import type { LeaveStatus } from "../../types";

const STYLES: Record<LeaveStatus, string> = {
  pending: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
  approved: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
  rejected: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
};

export default function LeaveStatusBadge({ status }: { status: LeaveStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ${STYLES[status]}`}>
      {status}
    </span>
  );
}
