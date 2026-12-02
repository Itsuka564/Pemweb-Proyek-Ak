import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BookingForm from "./BookingForm";
import { getAssets } from "@/lib/db/assets";
import { getRentalSettings } from "@/lib/db/settings";

export const metadata = {
  title: "Ajukan Penyewaan Aset — SewaAset",
  description: "Formulir pengajuan penyewaan multi-aset tanah, gedung, dan ruangan.",
};

async function BookingPageContent({ searchParamsPromise }) {
  await connection();
  const params = await searchParamsPromise;
  const initialAssetId = params?.assetId || "";

  const [availableAssets, settings] = await Promise.all([
    getAssets(),
    getRentalSettings(),
  ]);

  return (
    <BookingForm
      availableAssets={availableAssets}
      initialAssetId={initialAssetId}
      settings={settings}
    />
  );
}

export default function BookingPage({ searchParams }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f9]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#d9e1e7] pb-5">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5a6b78] mb-2">
              <Link href="/penyewa/dashboard" className="hover:text-[#0e6b7a] transition-colors">
                Dashboard
              </Link>
              <span>/</span>
              <span className="text-[#16222b] font-semibold">Ajukan Sewa</span>
            </nav>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0a4a56] tracking-tight">
              Pengajuan Penyewaan Aset
            </h1>
            <p className="text-sm text-[#5a6b78] mt-1">
              Pilih satu atau beberapa aset, tentukan tanggal kalender inklusif, lalu kirim pengajuan ke Administrator.
            </p>
          </div>
          <Link
            href="/katalog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0e6b7a] hover:text-[#0a4a56] transition-colors shrink-0"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span>Kembali ke Katalog</span>
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="p-12 text-center text-xs text-[#5a6b78] bg-white rounded-2xl border border-[#d9e1e7]">
              Memuat formulir pengajuan sewa...
            </div>
          }
        >
          <BookingPageContent searchParamsPromise={searchParams} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
