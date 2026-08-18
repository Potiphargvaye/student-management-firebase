"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  FileText,
  BarChart3,
  ClipboardCheck,
  Users,
  UserPlus,
  GraduationCap,
  X,
  type LucideIcon,
} from "lucide-react";
import { getNavigationForRole } from "../../lib/navigation";
import { useAuth } from "../../context/AuthContext";

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  CalendarCheck,
  FileText,
  BarChart3,
  ClipboardCheck,
  Users,
  UserPlus,
};

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { profile } = useAuth();
  const pathname = usePathname();
  const items = profile ? getNavigationForRole(profile.role) : [];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[var(--color-navy-900)] text-white flex flex-col transition-transform duration-200 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
       <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
  <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
    <span
      className="w-9 h-9 rounded-xl flex items-center justify-center"
      style={{ background: "var(--gradient-brand)" }}
    >
      <GraduationCap size={18} />
    </span>

    <div className="flex flex-col">
      <span>SchoolGear</span>
      {profile && (
        <span className="text-xs text-white/50 capitalize font-normal">
          {profile.role}
        </span>
      )}
    </div>
  </Link>

  <button
    className="lg:hidden text-white/70"
    onClick={onClose}
    aria-label="Close menu"
  >
    <X size={20} />
  </button>
</div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto scroll-thin">
          {items.map((item) => {
            const Icon = ICONS[item.icon] ?? LayoutDashboard;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/65 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {profile && (
          <div className="px-5 py-4 border-t border-white/10 text-xs text-white/50">
            Signed in as <span className="text-white/80 font-medium capitalize">{profile.role}</span>
          </div>
        )}
      </aside>
    </>
  );
}
