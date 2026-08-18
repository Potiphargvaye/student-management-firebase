"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import EmptyState from "../ui/EmptyState";

interface AttendancePieChartProps {
  present: number;
  absent: number;
}

const COLORS = ["#16A34A", "#DC2626"];

export default function AttendancePieChart({ present, absent }: AttendancePieChartProps) {
  const data = [
    { name: "Present", value: present },
    { name: "Absent", value: absent },
  ];

  if (present === 0 && absent === 0) {
    return <EmptyState message="No attendance data available yet." />;
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
