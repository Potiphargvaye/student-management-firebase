import Link from "next/link";
import { GraduationCap, CalendarCheck, ClipboardCheck, BarChart3 } from "lucide-react";
import SchoolIllustration from "@/components/auth/SchoolIllustration";

export default function Home() {
  return (
    <div className="min-h-screen w-full flex items-center" style={{ background: "var(--gradient-hero)" }}>
      <div className="w-full max-w-6xl mx-auto px-6 py-12 sm:px-10 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
        <section className="max-w-lg">
          <div className="inline-flex items-center gap-2 text-white font-semibold mb-7">
            <span className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center backdrop-blur-md">
              <GraduationCap size={22} />
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight tracking-tight">
            School<span className="text-[var(--color-sky-300)]">Gear</span>
          </h1>
          <p className="mt-2 text-xl font-medium text-white/75">Student Management System</p>

          <p className="mt-5 text-white/85 leading-relaxed">
            Attendance, leave requests, and reporting in one place — built for
            students and teachers, with role-based dashboards and clear
            statistics.
          </p>

          <ul className="mt-6 flex flex-wrap gap-3">
            <li className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/20 px-4 py-2 text-sm text-white backdrop-blur-md">
              <CalendarCheck size={15} /> Attendance
            </li>
            <li className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/20 px-4 py-2 text-sm text-white backdrop-blur-md">
              <ClipboardCheck size={15} /> Leave Approvals
            </li>
            <li className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/20 px-4 py-2 text-sm text-white backdrop-blur-md">
              <BarChart3 size={15} /> Reports
            </li>
          </ul>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-full bg-white text-[var(--color-purple-700)] font-bold text-sm px-7 py-3.5 hover:-translate-y-0.5 transition-transform"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-white/10 border border-white/30 text-white font-semibold text-sm px-7 py-3.5 hover:bg-white/18 transition-colors"
            >
              Create Account
            </Link>
          </div>
        </section>

        <section className="hidden lg:flex items-center justify-center" aria-hidden="true">
          <SchoolIllustration />
        </section>
      </div>
    </div>
  );
}
