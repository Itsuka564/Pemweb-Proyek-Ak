"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";

function buildNavLinks(role, user) {
  const links = [
    { label: "Beranda", href: "/" },
    { label: "Katalog Aset", href: "/katalog" },
  ];

  if (user) {
    if (role === "admin") {
      links.push({ label: "Dashboard Admin", href: "/admin/dashboard" });
    } else if (role === "petugas") {
      links.push({ label: "Dashboard Petugas", href: "/petugas/dashboard" });
    } else {
      links.push({ label: "Dashboard", href: "/penyewa/dashboard" });
      links.push({ label: "Ajukan Sewa", href: "/penyewa/ajukan" });
      links.push({ label: "Verifikasi & Profil", href: "/penyewa/verifikasi" });
    }
  }

  return links;
}

function NavLinksList({ role, user, onNavigate }) {
  const pathname = usePathname();
  const navLinks = buildNavLinks(role, user);

  return (
    <nav className="hidden md:flex items-center gap-1" aria-label="Navigasi utama">
      {navLinks.map((link) => {
        const isActive =
          pathname === link.href ||
          (link.href !== "/" && pathname?.startsWith(link.href));
        return (
          <Link
            key={link.href}
            href={link.href}
            prefetch={false}
            onClick={onNavigate}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
              isActive
                ? "bg-white/15 text-white"
                : "text-[#d7edf0] hover:text-white hover:bg-white/10"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function NavLinksFallback() {
  return (
    <nav className="hidden md:flex items-center gap-1 text-xs text-[#d7edf0]">
      <Link href="/" prefetch={false} className="px-3 py-2">Beranda</Link>
      <Link href="/katalog" prefetch={false} className="px-3 py-2">Katalog Aset</Link>
    </nav>
  );
}

function MobileNavLinksList({ role, user, onNavigate }) {
  const pathname = usePathname();
  const mobileLinks = buildNavLinks(role, user);

  return (
    <nav className="space-y-1" aria-label="Menu seluler">
      {mobileLinks.map((link) => {
        const isActive =
          pathname === link.href ||
          (link.href !== "/" && pathname?.startsWith(link.href));
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`block px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              isActive
                ? "bg-[#0e6b7a] text-white"
                : "text-[#d7edf0] hover:bg-white/10 hover:text-white"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function Navbar({
  user: propUser = null,
  role: propRole = null,
  profile: propProfile = null,
  onSignOut,
}) {
  const auth = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentUser = propUser || auth?.user || null;
  const currentRole = propRole || auth?.role || null;
  const currentProfile = propProfile || auth?.profile || null;
  const isAuthLoading = !propUser && Boolean(auth?.loading);

  const handleSignOut = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      if (onSignOut) {
        await onSignOut();
      } else if (auth?.signOut) {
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
    <header className="sticky top-0 z-40 bg-[#0a4a56] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Desktop Nav */}
          <div className="flex items-center gap-6 lg:gap-8">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-extrabold text-lg tracking-tight group shrink-0"
            >
              <img
                src="/logo.png"
                alt="Logo SewaAset"
                className="h-9 w-auto object-contain transition-transform group-hover:scale-105"
                style={{
                  filter:
                    "drop-shadow(1px 0 0 #ffffff) drop-shadow(-1px 0 0 #ffffff) drop-shadow(0 1px 0 #ffffff) drop-shadow(0 -1px 0 #ffffff)",
                }}
              />
              <span className="text-white text-xl">SewaAset</span>
            </Link>

            <Suspense fallback={<NavLinksFallback />}>
              <NavLinksList role={currentRole} user={currentUser} />
            </Suspense>
          </div>

          {/* Right Area: Auth & Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            {isAuthLoading && !currentUser ? (
              <div className="hidden sm:flex items-center gap-2" aria-hidden="true">
                <div className="w-24 h-8 rounded-lg bg-white/10 animate-pulse" />
              </div>
            ) : currentUser ? (
              <div className="flex items-center gap-3">
                <Link
                  href={currentRole === "admin" ? "/admin/dashboard" : currentRole === "petugas" ? "/petugas/dashboard" : "/penyewa/verifikasi"}
                  className="hidden sm:flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-[#0e6b7a] border border-white/25 text-white text-xs font-bold grid place-items-center shrink-0">
                    {(currentProfile?.full_name || currentUser.email || "U")[0].toUpperCase()}
                  </span>
                  <div className="flex flex-col items-start text-left leading-tight">
                    <span className="text-xs font-bold text-white truncate max-w-[140px]">
                      {currentProfile?.full_name || currentUser.email?.split("@")[0] || "Pengguna"}
                    </span>
                    <span className="text-[10px] font-semibold text-[#d7edf0]">
                      {currentRole === "admin" ? "Administrator" : currentRole === "petugas" ? "Petugas Lapangan" : "Akun Penyewa"}
                    </span>
                  </div>
                </Link>

                <Button
                  variant="outline-white"
                  size="sm"
                  onClick={handleSignOut}
                  disabled={isLoggingOut}
                  className="hidden sm:inline-flex"
                >
                  {isLoggingOut ? "Keluar..." : "Keluar"}
                </Button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link href="/masuk">
                  <Button variant="outline-white" size="sm">
                    Masuk
                  </Button>
                </Link>
                <Link href="/daftar">
                  <Button variant="accent" size="sm">
                    Daftar
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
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
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#073842] px-4 py-4 space-y-3">
          <Suspense fallback={null}>
            <MobileNavLinksList
              role={currentRole}
              user={currentUser}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </Suspense>

          <div className="pt-3 border-t border-white/10">
            {isAuthLoading && !currentUser ? (
              <div className="h-9 rounded-lg bg-white/10 animate-pulse" aria-hidden="true" />
            ) : currentUser ? (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">
                    {currentProfile?.full_name || currentUser.email}
                  </p>
                  <Badge variant="tersedia" className="mt-1 text-[10px] px-2 py-0">
                    {currentRole || "Penyewa"}
                  </Badge>
                </div>
                <Button
                  variant="outline-white"
                  size="sm"
                  onClick={handleSignOut}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? "Keluar..." : "Keluar"}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/masuk" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline-white" size="sm" className="w-full py-2.5">
                    Masuk
                  </Button>
                </Link>
                <Link href="/daftar" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="accent" size="sm" className="w-full py-2.5">
                    Daftar
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
