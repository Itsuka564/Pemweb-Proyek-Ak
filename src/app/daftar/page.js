import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import RegisterForm from "./RegisterForm";

export const metadata = {
  title: "Daftar Akun — SewaAset",
  description: "Daftar akun penyewa aset tanah, gedung, dan ruangan.",
};

export default function RegisterPage() {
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
                Mulai penyewaan aset resmi secara terstruktur.
              </h1>
              <p className="text-xs sm:text-sm text-[#d7edf0] leading-relaxed">
                Buat akun penyewa untuk mengakses pengajuan jadwal, verifikasi identitas KTP/NPWP/NIB, dan kontrak sewa elektronik.
              </p>
            </div>

            <div className="space-y-3 border-t border-white/15 pt-6 text-xs text-[#d7edf0]">
              <p className="font-bold text-white">Alur setelah mendaftar:</p>
              <ol className="space-y-2 list-decimal list-inside">
                <li>Konfirmasi email pendaftaran Anda.</li>
                <li>Lengkapi dokumen verifikasi identitas.</li>
                <li>Ajukan penyewaan aset sesuai tanggal tersedia.</li>
              </ol>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
            <div className="space-y-1.5 mb-6">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0a4a56] tracking-tight">
                Buat Akun Penyewa
              </h2>
              <p className="text-xs sm:text-sm text-[#5a6b78]">
                Lengkapi data diri Anda untuk mulai menggunakan layanan SewaAset.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="text-center py-6 text-xs text-[#5a6b78]">
                  Memuat formulir pendaftaran...
                </div>
              }
            >
              <RegisterForm />
            </Suspense>

            <div className="mt-6 pt-5 border-t border-[#e9eff3] text-center text-xs text-[#5a6b78]">
              Sudah memiliki akun?{" "}
              <Link href="/masuk" className="font-bold text-[#0e6b7a] hover:underline">
                Masuk di sini
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
