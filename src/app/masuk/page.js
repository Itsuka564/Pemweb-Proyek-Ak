import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import LoginForm from "./LoginForm";

export const metadata = {
  title: "Masuk — SewaAset",
  description: "Masuk ke akun SewaAset untuk mengelola penyewaan aset.",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f9]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="max-w-4xl w-full bg-white border border-[#d9e1e7] rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Context Panel */}
          <div className="lg:col-span-5 bg-[#0a4a56] text-white p-7 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="Logo SewaAset"
                  className="h-8 w-auto object-contain"
                  style={{
                    filter:
                      "drop-shadow(1px 0 0 #ffffff) drop-shadow(-1px 0 0 #ffffff) drop-shadow(0 1px 0 #ffffff) drop-shadow(0 -1px 0 #ffffff)",
                  }}
                />
                <span className="font-extrabold text-lg text-white">SewaAset</span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight leading-snug">
                Kelola seluruh penyewaan aset dalam satu portal.
              </h1>
              <p className="text-xs sm:text-sm text-[#d7edf0] leading-relaxed">
                Pantau status persetujuan, selesaikan pembayaran tagihan, dan unduh dokumen perjanjian sewa (PKS) Anda di satu tempat.
              </p>
            </div>

            <ul className="space-y-3 text-xs text-[#d7edf0] border-t border-white/15 pt-6">
              <li className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-[#f2a33a] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Cek jadwal &amp; ajukan sewa beberapa aset sekaligus</span>
              </li>
              <li className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-[#f2a33a] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Pemberitahuan langsung saat pengajuan disetujui</span>
              </li>
              <li className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-[#f2a33a] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Kontrak PKS &amp; berita acara terarsip rapi</span>
              </li>
            </ul>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
            <div className="space-y-1.5 mb-6">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0a4a56] tracking-tight">
                Masuk ke Akun
              </h2>
              <p className="text-xs sm:text-sm text-[#5a6b78]">
                Masukkan email dan kata sandi terdaftar untuk melanjutkan.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="text-center py-6 text-xs text-[#5a6b78]">
                  Memuat formulir masuk...
                </div>
              }
            >
              <LoginForm />
            </Suspense>

            <div className="mt-6 pt-5 border-t border-[#e9eff3] text-center text-xs text-[#5a6b78]">
              Belum memiliki akun penyewa?{" "}
              <Link href="/daftar" className="font-bold text-[#0e6b7a] hover:underline">
                Daftar akun sekarang
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
