import type { AttendanceRecord } from "../types";
import type { MonthlyAttendancePoint } from "../components/charts/MonthlyAttendanceChart";

export function countByStatus(records: AttendanceRecord[]) {
  const present = records.filter((r) => r.status === "present").length;
  const absent = records.filter((r) => r.status === "absent").length;
  return { present, absent };
}

export function attendancePercentage(records: AttendanceRecord[]): number {
  if (records.length === 0) return 0;
  const { present } = countByStatus(records);
  return Math.round((present / records.length) * 100);
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Buckets attendance records by calendar month for the current year. */
export function toMonthlyPoints(records: AttendanceRecord[]): MonthlyAttendancePoint[] {
  const buckets = new Map<number, { present: number; absent: number }>();

  for (const record of records) {
    const date = new Date(record.date);
    if (Number.isNaN(date.getTime())) continue;
    const month = date.getMonth();
    const bucket = buckets.get(month) ?? { present: 0, absent: 0 };
    if (record.status === "present") bucket.present += 1;
    else bucket.absent += 1;
    buckets.set(month, bucket);
  }

  // Show the last 6 months for a readable chart.
  const now = new Date().getMonth();
  const months: number[] = [];
  for (let i = 5; i >= 0; i--) {
    months.push((now - i + 12) % 12);
  }

  return months.map((m) => ({
    month: MONTH_LABELS[m],
    present: buckets.get(m)?.present ?? 0,
    absent: buckets.get(m)?.absent ?? 0,
  }));
}
