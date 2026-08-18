"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import EmptyState from "../ui/EmptyState";

export interface MonthlyAttendancePoint {
  month: string; // e.g. "Jan"
  present: number;
  absent: number;
}

export default function MonthlyAttendanceChart({ data }: { data: MonthlyAttendancePoint[] }) {
  const hasData = data.some((d) => d.present > 0 || d.absent > 0);

  if (!hasData) {
    return <EmptyState message="No attendance data available yet." />;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
        <Tooltip />
        <Bar dataKey="present" fill="#38BDF8" radius={[6, 6, 0, 0]} name="Present" />
        <Bar dataKey="absent" fill="#8467FF" radius={[6, 6, 0, 0]} name="Absent" />
      </BarChart>
    </ResponsiveContainer>
  );
}
