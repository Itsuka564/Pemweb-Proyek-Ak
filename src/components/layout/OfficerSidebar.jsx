"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import { useAuth } from "@/components/providers/AuthProvider";

function OfficerNavIcon({ name, className = "w-4 h-4 shrink-0" }) {
  const props = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...props}>
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </svg>
      );
    case "tugas":
      return (
        <svg {...props}>
          <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="M12 11h4" />
          <path d="M12 16h4" />
          <path d="M8 11h.01" />
          <path d="M8 16h.01" />
        </svg>
      );
    case "handover":
      return (
        <svg {...props}>
          <path d="m11 17 2 2a1 1 0 1 0 3-3" />
          <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
          <path d="m21 3 1 11h-2" />
          <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
          <path d="M3 4h8" />
        </svg>
      );
    case "return":
      return (
        <svg {...props}>
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      );
    case "history":
      return (
        <svg {...props}>
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      );
    case "keluar":
      return (
        <svg {...props}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" x2="9" y1="12" y2="12" />
        </svg>
      );
    default:
      return null;
  }
}

const OFFICER_NAV_ITEMS = [
  { label: "Dashboard Tugas", href: "/petugas/dashboard", icon: "dashboard", exact: true },
  { label: "Semua Tugas Lapangan", href: "/petugas/tugas", icon: "tugas" },
];

export default function OfficerSidebar({ userProfile, pendingCounts = {} }) {
  const pathname = usePathname();
  const auth = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      if (auth?.signOut) {
        await auth.signOut();
      } else {
        window.location.href = "/auth/keluar";
      }
    } catch {
      window.location.href = "/";
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <aside className="w-full md:w-64 bg-[#0a4a56] text-white flex flex-col shrink-0 border-b md:border-b-0 md:border-r border-[#0e6b7a]/30 md:sticky md:top-0 md:h-screen">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <Link href="/petugas/dashboard" className="flex items-center gap-2.5 font-extrabold text-base tracking-tight">
          <img
            src="/logo.png"
            alt="Logo SewaAset"
            className="h-9 w-auto object-contain"
            style={{
              filter:
                "drop-shadow(1px 0 0 #ffffff) drop-shadow(-1px 0 0 #ffffff) drop-shadow(0 1px 0 #ffffff) drop-shadow(0 -1px 0 #ffffff)",
            }}
          />
          <div className="flex flex-col leading-none">
            <span className="text-white text-base">SewaAset</span>
            <span className="text-[10px] text-[#f2a33a] font-semibold tracking-wider uppercase mt-0.5">
              Portal Petugas
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Tutup menu petugas" : "Buka menu petugas"}
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          {mobileOpen ? (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Collapsible Body on Mobile */}
      <div className={`${mobileOpen ? "flex" : "hidden"} md:flex flex-col flex-1 min-h-0`}>
        {/* Profile Mini Card */}
        <div className="p-3.5 mx-3 my-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0e6b7a] text-white font-bold grid place-items-center text-xs shrink-0 border border-white/20">
            {(userProfile?.full_name || "PT")[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">
              {userProfile?.full_name || "Petugas Lapangan"}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Badge variant="info" className="text-[9px] px-1.5 py-0">
                {userProfile?.role === "admin" ? "Admin (Petugas)" : "Petugas Lapangan"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Nav Menu */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto pb-4" aria-label="Navigasi petugas">
          <p className="px-3 pt-1 pb-1 text-[10px] font-bold tracking-wider text-white/50 uppercase">
            Menu Operasional
          </p>

          {OFFICER_NAV_ITEMS.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname?.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs transition-colors ${
                  isActive
                    ? "bg-[#0e6b7a] text-white font-bold shadow-xs"
                    : "text-[#d7edf0] font-medium hover:text-white hover:bg-white/10"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <OfficerNavIcon name={item.icon} className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
              </Link>
            );
          })}

          <div className="pt-4 pb-1 space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold tracking-wider text-white/50 uppercase">
              Antrean Lapangan
            </p>

            <Link
              href="/petugas/tugas?status=serah_terima"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#d7edf0] hover:text-white hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <OfficerNavIcon name="handover" className="w-4 h-4 shrink-0 text-[#d7edf0]/80" />
                <span>Serah Terima</span>
              </div>
              {pendingCounts.handovers > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums rounded-full bg-[#dff3e8] text-[#17633c]">
                  {pendingCounts.handovers}
                </span>
              )}
            </Link>

            <Link
              href="/petugas/tugas?status=pengembalian"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#d7edf0] hover:text-white hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <OfficerNavIcon name="return" className="w-4 h-4 shrink-0 text-[#d7edf0]/80" />
                <span>Pengembalian</span>
              </div>
              {pendingCounts.returns > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums rounded-full bg-[#f2a33a] text-[#16222b]">
                  {pendingCounts.returns}
                </span>
              )}
            </Link>

            <Link
              href="/petugas/tugas?status=selesai"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#d7edf0] hover:text-white hover:bg-white/10 transition-colors"
            >
              <OfficerNavIcon name="history" className="w-4 h-4 shrink-0 text-[#d7edf0]/80" />
              <span>Riwayat Selesai</span>
            </Link>
          </div>
        </nav>

        {/* Logout Footer */}
        <div className="p-3.5 border-t border-white/10">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isLoggingOut}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 text-xs font-semibold text-red-200 hover:text-white bg-red-950/30 hover:bg-red-900/50 border border-red-500/20 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <OfficerNavIcon name="keluar" className="w-4 h-4 shrink-0" />
            <span>{isLoggingOut ? "Mengeluarkan..." : "Keluar Sesi"}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
