import Link from "next/link";
import { GraduationCap } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <div
      className="min-h-screen w-full flex items-center"
      style={{ background: "var(--gradient-hero)" }}
    >
      <div className="w-full max-w-6xl mx-auto px-6 py-10 sm:px-10 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
        
        {/* Authentication Form */}
        <section className="max-w-md mx-auto lg:mx-0 w-full">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white font-semibold mb-7"
          >
            <GraduationCap size={22} />
            <span>EduTrack</span>
          </Link>

          <div className="rounded-3xl border border-white/15 bg-[rgba(10,12,36,0.55)] backdrop-blur-xl p-7 sm:p-9 shadow-[0_20px_45px_-20px_rgba(9,12,40,0.65)]">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {title}
            </h1>

            <p className="mt-2 text-sm text-white/75">
              {subtitle}
            </p>

            {children}
          </div>
        </section>

        {/* Education Illustration */}
        <section
          className="hidden lg:flex items-center justify-center"
          aria-hidden="true"
        >
          <img
            src="/Education-amico.png"
            alt="Education illustration"
            className="w-full max-w-lg h-auto object-contain"
          />
        </section>

      </div>
    </div>
  );
}