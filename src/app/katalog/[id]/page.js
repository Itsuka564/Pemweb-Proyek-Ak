import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import AvailabilityCalendar from "./AvailabilityCalendar";
import { getAssetById, getAssetBookingBlocks } from "@/lib/db/assets";
import { getRentalSettings } from "@/lib/db/settings";

function AssetPlaceholder({ category = "", name = "", className = "w-24 h-24 text-[#0e6b7a]/60" }) {
  const text = `${category} ${name}`.toLowerCase();

  if (text.includes("parkir") || text.includes("mobil") || text.includes("kendaraan")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="18" height="18" x="3" y="3" rx="3" />
        <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
      </svg>
    );
  }

  if (text.includes("tanah") || text.includes("lahan")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m2 20 7-8 4 5 3-4 6 7Z" />
        <path d="M17 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0" />
        <path d="M2 20h20" />
      </svg>
    );
  }

  if (text.includes("auditorium") || text.includes("teater") || text.includes("panggung")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 19h20" />
        <path d="M5 19v-4a7 7 0 0 1 14 0v4" />
        <path d="M9 19v-2a3 3 0 0 1 6 0v2" />
        <circle cx="12" cy="7" r="2" />
      </svg>
    );
  }

  if (text.includes("ruang") || text.includes("meeting") || text.includes("rapat")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3" />
        <path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0Z" />
        <path d="M5 18v3" />
        <path d="M19 18v3" />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
      <path d="M9 22v-4h6v4" />
      <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
    </svg>
  );
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const asset = await getAssetById(id);
  if (!asset) return { title: "Aset Tidak Ditemukan" };
  return {
    title: `${asset.name} — SewaAset`,
    description: asset.description,
  };
}

async function AssetDetailContent({ paramsPromise }) {
  const { id } = await paramsPromise;
  const [asset, blocks, settings] = await Promise.all([
    getAssetById(id),
    getAssetBookingBlocks(id),
    getRentalSettings(),
  ]);

  if (!asset) {
    notFound();
  }

  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(number);
  };

  return (
    <div className="space-y-6">
      {/* Asset Title Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#d9e1e7] pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#0e6b7a] bg-[#eef7f8] px-2.5 py-0.5 rounded-md border border-[#d7edf0]">
              {asset.code}
            </span>
            <span className="text-xs font-semibold text-[#5a6b78]">{asset.category}</span>
            <Badge status={asset.status === "siap" ? "tersedia" : asset.status} />
            <Badge status={asset.condition === "baik" ? "baik" : asset.condition} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0a4a56] tracking-tight">
            {asset.name}
          </h1>
          <p className="text-xs sm:text-sm text-[#5a6b78] inline-flex items-center gap-1.5">
            <svg className="w-4 h-4 text-[#0e6b7a] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>{asset.location}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Gallery, Specs, Calendar */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-[#d9e1e7] rounded-2xl overflow-hidden shadow-xs">
            <div className="aspect-[16/9] bg-[#eef7f8] flex items-center justify-center relative overflow-hidden">
              {asset.photos?.[0]?.url ? (
                <img
                  src={asset.photos[0].url}
                  alt={asset.photos[0].alt_text || asset.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <AssetPlaceholder
                  category={asset.category}
                  name={asset.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 text-[#0e6b7a]/55"
                />
              )}
            </div>

            {asset.photos && asset.photos.length > 1 && (
              <div className="p-4 border-t border-[#e9eff3] flex gap-3 overflow-x-auto">
                {asset.photos.map((p, idx) => (
                  <div
                    key={idx}
                    className="w-24 h-16 rounded-lg bg-[#eef7f8] border border-[#d9e1e7] shrink-0 overflow-hidden"
                  >
                    {p.url ? (
                      <img src={p.url} alt={p.alt_text || asset.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-slate-400">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                          <circle cx="9" cy="9" r="2" />
                          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                        </svg>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Card title="Deskripsi &amp; Informasi Teknis">
            <p className="text-sm text-[#16222b] leading-relaxed">
              {asset.description || "Tidak ada deskripsi detail untuk aset ini."}
            </p>

            <dl className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4 pt-5 border-t border-[#e9eff3]">
              <div>
                <dt className="text-xs font-semibold text-[#5a6b78]">Kode Aset</dt>
                <dd className="text-sm font-bold text-[#16222b] font-mono mt-0.5">{asset.code}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#5a6b78]">Kategori</dt>
                <dd className="text-sm font-bold text-[#16222b] mt-0.5">{asset.category}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#5a6b78]">Luas Area</dt>
                <dd className="text-sm font-bold text-[#16222b] tabular-nums mt-0.5">
                  {asset.areaSize ? `${asset.areaSize} ${asset.areaUnit}` : "-"}
                </dd>
              </div>
            </dl>
          </Card>

          {asset.specifications && Object.keys(asset.specifications).length > 0 && (
            <Card title="Spesifikasi &amp; Fasilitas">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(asset.specifications).map(([key, val]) => (
                  <div key={key} className="p-4 rounded-xl bg-[#fafcfd] border border-[#e9eff3]">
                    <span className="text-xs font-bold text-[#5a6b78] block capitalize">
                      {key.replace(/([A-Z])/g, " $1")}
                    </span>
                    <div className="text-xs font-semibold text-[#16222b] mt-1">
                      {Array.isArray(val) ? (
                        <ul className="list-disc list-inside space-y-0.5">
                          {val.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <span>{String(val)}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <AvailabilityCalendar blocks={blocks} settings={settings} />
        </div>

        {/* Right Column: Sticky Pricing & Booking CTA */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-[#d9e1e7] rounded-2xl p-6 shadow-sm sticky top-24 space-y-5">
            <div>
              <span className="text-xs font-semibold text-[#5a6b78] block">
                Tarif Penyewaan Resmi
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-black text-[#0a4a56] tabular-nums">
                  {formatRupiah(asset.dailyRate)}
                </span>
                <span className="text-xs font-medium text-[#5a6b78]">/ hari kalender</span>
              </div>
            </div>

            {(asset.monthlyRate || asset.yearlyRate) && (
              <div className="p-3.5 rounded-xl bg-[#eef7f8] border border-[#d7edf0] text-xs space-y-1.5">
                <span className="font-bold text-[#0a4a56] block">Opsi Tarif Paket:</span>
                {asset.monthlyRate && (
                  <p className="text-[#16222b] tabular-nums">
                    Bulanan: <strong>{formatRupiah(asset.monthlyRate)}</strong> / bulan
                  </p>
                )}
                {asset.yearlyRate && (
                  <p className="text-[#16222b] tabular-nums">
                    Tahunan: <strong>{formatRupiah(asset.yearlyRate)}</strong> / tahun
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2.5 pt-4 border-t border-[#e9eff3] text-xs text-[#5a6b78]">
              <div className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-[#17633c] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Perhitungan inklusif hari kalender penuh</span>
              </div>
              <div className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-[#17633c] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Buffer persiapan {settings.preparation_before_days} hari sebelum sewa</span>
              </div>
              <div className="flex items-center gap-2.5">
                <svg className="w-4 h-4 text-[#17633c] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Kontrak PKS sah terbit otomatis pasca-lunas</span>
              </div>
            </div>

            <div className="pt-2">
              <Link href={`/penyewa/ajukan?assetId=${asset.id}`} className="block">
                <Button variant="accent" size="lg" className="w-full py-3.5 text-sm sm:text-base">
                  Ajukan Sewa Aset Ini
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AssetDetailPage({ params }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f9]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5a6b78]">
          <Link href="/" className="hover:text-[#0e6b7a] transition-colors">
            Beranda
          </Link>
          <span>/</span>
          <Link href="/katalog" className="hover:text-[#0e6b7a] transition-colors">
            Katalog Aset
          </Link>
          <span>/</span>
          <span className="text-[#16222b] font-semibold">Detail Aset</span>
        </nav>

        <Suspense
          fallback={
            <div className="p-12 text-center text-xs text-[#5a6b78] bg-white rounded-2xl border border-[#d9e1e7]">
              Memuat detail aset...
            </div>
          }
        >
          <AssetDetailContent paramsPromise={params} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
