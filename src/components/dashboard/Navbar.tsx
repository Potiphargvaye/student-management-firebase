"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, LogOut, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { profile, logout } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      router.replace("/login");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="h-16 flex items-center justify-between px-4 sm:px-6 bg-white border-b border-slate-100 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden text-slate-500 hover:text-slate-800"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
        <div>
          <p className="text-sm text-slate-400">Welcome back</p>
          <p className="font-semibold text-slate-900 leading-tight">{profile?.name ?? "…"}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-sm"
          style={{ background: "var(--gradient-brand)" }}
          aria-hidden="true"
        >
          {(profile?.name ?? "?").charAt(0).toUpperCase()}
        </div>
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-50 disabled:opacity-60"
          title="Log out"
          aria-label="Log out"
        >
          {isLoggingOut ? <Loader2 size={16} className="animate-spin" /> : <LogOut size={16} />}
        </button>
      </div>
    </header>
  );
}
