import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import HeroSearchBar from "@/components/home/HeroSearchBar";
import HomeFaqAccordion from "@/components/home/HomeFaqAccordion";
import { getAssets, getAssetCategories } from "@/lib/db/assets";

function formatRupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(number || 0);
}

function AssetIcon({ category = "", name = "", className = "w-12 h-12 text-[#0e6b7a]/60" }) {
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
        <path d="M5 18v3M19 18v3" />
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

async function HeroSectionAsync() {
  const [assets, categories] = await Promise.all([
    getAssets(),
    getAssetCategories(),
  ]);
  const spotlightAsset = assets[0] || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      {/* Left: Search-Oriented Value Prop */}
      <div className="lg:col-span-7 space-y-6">
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-white">
          Temukan dan sewa aset properti dengan kepastian jadwal.
        </h1>
        <p className="text-base sm:text-lg text-[#d7edf0] leading-relaxed max-w-2xl">
          Cari gedung pertemuan, lahan terbuka, atau ruang operasional yang tersedia. Periksa kalender bebas bentrok, bayar melalui Xendit, dan terima kontrak PKS elektronik secara otomatis.
        </p>

        <HeroSearchBar categories={categories} />

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link href="/katalog">
            <Button variant="outline-white" size="md" className="px-5 py-2.5 text-xs sm:text-sm">
              Jelajahi Semua Katalog
            </Button>
          </Link>
          <Link href="/daftar">
            <Button variant="ghost" size="md" className="text-[#d7edf0] hover:text-white hover:bg-white/10 px-4 py-2.5 text-xs sm:text-sm">
              Daftar Akun Penyewa
            </Button>
          </Link>
        </div>
      </div>

      {/* Right: Real Asset Spotlight */}
      <div className="lg:col-span-5">
        {spotlightAsset ? (
          <div className="bg-white text-[#16222b] rounded-2xl border border-white/20 shadow-xl overflow-hidden">
            <div className="relative aspect-[16/9] bg-[#eef7f8] overflow-hidden">
              {spotlightAsset.photo && spotlightAsset.photo.startsWith("http") ? (
                <img
                  src={spotlightAsset.photo}
                  alt={spotlightAsset.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <AssetIcon
                    category={spotlightAsset.category}
                    name={spotlightAsset.name}
                    className="w-16 h-16 text-[#0e6b7a]/55"
                  />
                </div>
              )}
              <div className="absolute top-3 left-3">
                <span className="px-2.5 py-1 rounded-md bg-white/95 text-[#0a4a56] text-[11px] font-bold border border-[#d9e1e7]">
                  {spotlightAsset.category}
                </span>
              </div>
              <div className="absolute top-3 right-3">
                <Badge status="tersedia">Siap Sewa</Badge>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-mono font-semibold text-[#5a6b78]">
                    {spotlightAsset.code}
                  </span>
                  <h2 className="text-lg font-extrabold text-[#16222b] truncate">
                    {spotlightAsset.name}
                  </h2>
                  <p className="text-xs text-[#5a6b78] truncate mt-0.5">
                    {spotlightAsset.location}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[11px] text-[#5a6b78] block">Tarif Harian</span>
                  <span className="text-base font-black text-[#0a4a56] tabular-nums">
                    {formatRupiah(spotlightAsset.dailyRate)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#e9eff3]">
                <Link href={`/katalog/${spotlightAsset.id}`} className="flex-1">
                  <Button variant="primary" size="sm" className="w-full py-2.5">
                    Lihat Jadwal &amp; Spesifikasi
                  </Button>
                </Link>
                <Link href={`/penyewa/ajukan?assetId=${spotlightAsset.id}`}>
                  <Button variant="accent" size="sm" className="py-2.5 px-4">
                    Ajukan
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white/10 border border-white/15 rounded-2xl p-8 text-center text-sm text-[#d7edf0]">
            Katalog aset siap sewa tersedia untuk dijelajahi.
          </div>
        )}
      </div>
    </div>
  );
}

async function CategoryExplorerAsync() {
  const [categories, assets] = await Promise.all([
    getAssetCategories(),
    getAssets(),
  ]);

  if (categories.length === 0) return null;

  const countByCategory = assets.reduce((acc, a) => {
    const key = a.categoryId || a.category;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {categories.map((cat) => {
        const count = countByCategory[cat.id] ?? countByCategory[cat.name] ?? 0;
        return (
          <Link
            key={cat.id}
            href={`/katalog?category=${cat.id}`}
            className="group bg-white border border-[#d9e1e7] hover:border-[#0e6b7a] rounded-2xl p-5 flex items-start gap-4 transition-all hover:shadow-sm"
          >
            <div className="w-11 h-11 rounded-xl bg-[#eef7f8] text-[#0a4a56] grid place-items-center shrink-0 group-hover:bg-[#0a4a56] group-hover:text-white transition-colors">
              <AssetIcon category={cat.name} className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#16222b] group-hover:text-[#0e6b7a] truncate">
                  {cat.name}
                </h3>
                <span className="text-[11px] font-bold text-[#0a4a56] bg-[#eef7f8] px-2 py-0.5 rounded-full tabular-nums shrink-0">
                  {count} unit
                </span>
              </div>
              <p className="text-xs text-[#5a6b78] mt-1 line-clamp-2 leading-relaxed">
                {cat.description || `Jelajahi unit ${cat.name.toLowerCase()} yang tersedia.`}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

async function EditorialAssetsShowcaseAsync() {
  const assets = await getAssets();
  if (assets.length === 0) {
    return (
      <div className="bg-white border border-[#d9e1e7] rounded-2xl p-10 text-center text-sm text-[#5a6b78]">
        Belum ada aset yang dipublikasikan.
      </div>
    );
  }

  const leadAsset = assets[0];
  const secondaryAssets = assets.slice(1, 4);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Lead Editorial Asset */}
      <article className="lg:col-span-6 bg-white border border-[#d9e1e7] rounded-2xl overflow-hidden flex flex-col justify-between group hover:border-[#0e6b7a]/60 transition-colors">
        <div>
          <Link href={`/katalog/${leadAsset.id}`} className="block relative aspect-[16/10] bg-[#eef7f8] overflow-hidden">
            {leadAsset.photo && leadAsset.photo.startsWith("http") ? (
              <img
                src={leadAsset.photo}
                alt={leadAsset.name}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <AssetIcon
                  category={leadAsset.category}
                  name={leadAsset.name}
                  className="w-16 h-16 text-[#0e6b7a]/60"
                />
              </div>
            )}
            <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-white/95 text-[#0a4a56] text-xs font-bold border border-[#d9e1e7]">
                {leadAsset.category}
              </span>
              <Badge status="tersedia">Siap Sewa</Badge>
            </div>
          </Link>

          <div className="p-6 space-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5a6b78]">
              <span className="font-mono font-bold text-[#0a4a56]">{leadAsset.code}</span>
              <span>{leadAsset.location}</span>
              {leadAsset.areaSize && (
                <span className="tabular-nums">
                  Luas {leadAsset.areaSize} {leadAsset.areaUnit || "m²"}
                </span>
              )}
            </div>
            <h3 className="text-xl font-extrabold text-[#16222b] group-hover:text-[#0e6b7a] transition-colors">
              <Link href={`/katalog/${leadAsset.id}`}>{leadAsset.name}</Link>
            </h3>
            <p className="text-xs sm:text-sm text-[#5a6b78] line-clamp-2 leading-relaxed">
              {leadAsset.description || "Aset siap operasional dengan jadwal kalender terverifikasi dan dukungan kontrak PKS resmi."}
            </p>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#fafcfd] border-t border-[#e9eff3] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <div>
              <span className="text-[11px] text-[#5a6b78] block">Tarif Harian</span>
              <span className="text-lg font-black text-[#0a4a56] tabular-nums">
                {formatRupiah(leadAsset.dailyRate)}
              </span>
            </div>
            {leadAsset.monthlyRate && (
              <div className="pl-4 border-l border-[#d9e1e7]">
                <span className="text-[11px] text-[#5a6b78] block">Paket Bulanan</span>
                <span className="text-sm font-bold text-[#16222b] tabular-nums">
                  {formatRupiah(leadAsset.monthlyRate)}
                </span>
              </div>
            )}
          </div>

          <Link href={`/katalog/${leadAsset.id}`}>
            <Button variant="accent" size="sm" className="px-4 py-2">
              Lihat Jadwal &amp; Ajukan
            </Button>
          </Link>
        </div>
      </article>

      {/* Supporting Editorial Rows */}
      <div className="lg:col-span-6 flex flex-col justify-between gap-4">
        {secondaryAssets.map((asset) => (
          <article
            key={asset.id}
            className="flex-1 bg-white border border-[#d9e1e7] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 group hover:border-[#0e6b7a]/60 transition-colors"
          >
            <Link
              href={`/katalog/${asset.id}`}
              className="w-full sm:w-40 aspect-[16/10] sm:aspect-[4/3] rounded-xl bg-[#eef7f8] overflow-hidden shrink-0 flex items-center justify-center"
            >
              {asset.photo && asset.photo.startsWith("http") ? (
                <img
                  src={asset.photo}
                  alt={asset.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <AssetIcon
                  category={asset.category}
                  name={asset.name}
                  className="w-10 h-10 text-[#0e6b7a]/60"
                />
              )}
            </Link>

            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#0e6b7a]">
                    {asset.category}
                  </span>
                  <span className="text-[11px] font-mono text-[#5a6b78]">{asset.code}</span>
                </div>
                <h3 className="text-base font-bold text-[#16222b] group-hover:text-[#0e6b7a] truncate mt-0.5">
                  <Link href={`/katalog/${asset.id}`}>{asset.name}</Link>
                </h3>
                <p className="text-xs text-[#5a6b78] truncate mt-0.5">{asset.location}</p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#e9eff3]">
                <p className="text-sm font-extrabold text-[#0a4a56] tabular-nums">
                  {formatRupiah(asset.dailyRate)}
                  <span className="text-xs font-normal text-[#5a6b78]"> / hari</span>
                </p>
                <Link
                  href={`/katalog/${asset.id}`}
                  className="text-xs font-bold text-[#0e6b7a] hover:text-[#0a4a56] transition-colors shrink-0"
                >
                  Lihat Detail →
                </Link>
              </div>
            </div>
          </article>
        ))}

        {secondaryAssets.length === 0 && (
          <div className="flex-1 bg-white border border-[#d9e1e7] rounded-2xl p-8 flex items-center justify-center text-xs text-[#5a6b78]">
            Jelajahi katalog lengkap untuk melihat seluruh unit aset yang tersedia.
          </div>
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f9]">
      <Navbar />

      <main className="flex-1">
        {/* 1. Full-Bleed Search-First Hero */}
        <section className="hero-gradient text-white border-b border-white/10">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20">
            <Suspense
              fallback={
                <div className="h-72 rounded-2xl bg-white/10 animate-pulse" />
              }
            >
              <HeroSectionAsync />
            </Suspense>
          </div>
        </section>

        {/* 2. Category Explorer (Real DB Categories) */}
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 pb-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0a4a56] tracking-tight">
                Eksplorasi Kategori Aset
              </h2>
              <p className="text-xs sm:text-sm text-[#5a6b78] mt-1">
                Pilih jenis fasilitas sesuai kebutuhan acara, operasional, atau lahan usaha Anda.
              </p>
            </div>
            <Link href="/katalog" className="text-xs font-bold text-[#0e6b7a] hover:underline shrink-0">
              Lihat Semua Kategori →
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-24 bg-white border border-[#d9e1e7] rounded-2xl" />
                ))}
              </div>
            }
          >
            <CategoryExplorerAsync />
          </Suspense>
        </section>

        {/* 3. Editorial Featured Assets */}
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#d9e1e7] pb-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a4a56] tracking-tight">
                Aset Unggulan Siap Sewa
              </h2>
              <p className="text-xs sm:text-sm text-[#5a6b78] mt-1">
                Unit pilihan dengan informasi lokasi, luas area, dan tarif resmi yang transparan.
              </p>
            </div>
            <Link
              href="/katalog"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0e6b7a] hover:text-[#0a4a56] transition-colors shrink-0"
            >
              <span>Buka Katalog Lengkap</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="h-80 bg-white border border-[#d9e1e7] rounded-2xl animate-pulse" />
            }
          >
            <EditorialAssetsShowcaseAsync />
          </Suspense>
        </section>

        {/* 4. Operational Capabilities Band (White Surface) */}
        <section className="bg-white border-y border-[#d9e1e7]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a4a56] tracking-tight leading-snug">
                  Kendali penuh dari cek kalender hingga serah terima aset.
                </h2>
                <p className="text-sm text-[#5a6b78] leading-relaxed">
                  SewaAset menggantikan proses pengajuan manual dengan alur digital yang terukur—memastikan jadwal bebas bentrok, pembayaran terverifikasi, dan dokumen legalitas langsung tersedia.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link href="/penyewa/ajukan">
                    <Button variant="primary" size="md">
                      Ajukan Penyewaan Sekarang
                    </Button>
                  </Link>
                  <Link href="/katalog">
                    <Button variant="outline" size="md">
                      Cek Ketersediaan
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-[#e9eff3] border border-[#d9e1e7] rounded-2xl bg-[#fafcfd]">
                {[
                  {
                    title: "Kalender Inklusif Anti-Bentrok",
                    desc: "Setiap jadwal yang disetujui otomatis mengunci kalender aset beserta hari buffer persiapan sebelum dan sesudah pemakaian.",
                    tone: "bg-[#d7edf0] text-[#0a4a56]",
                    icon: (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect width="18" height="18" x="3" y="4" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" />
                      </svg>
                    ),
                  },
                  {
                    title: "Tarif Transparan Harian, Bulanan & Tahunan",
                    desc: "Kalkulasi biaya tampil rinci sejak pengajuan awal sesuai durasi hari kalender tanpa biaya tersembunyi.",
                    tone: "bg-[#fff0cc] text-[#7a5200]",
                    icon: (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                      </svg>
                    ),
                  },
                  {
                    title: "Pembayaran Digital Terverifikasi Xendit",
                    desc: "Mendukung Virtual Account, QRIS, e-Wallet, dan transfer bank dengan pembaruan status lunas otomatis.",
                    tone: "bg-[#dce9f8] text-[#1f4f8f]",
                    icon: (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect width="20" height="14" x="2" y="5" rx="2" />
                        <line x1="2" x2="22" y1="10" y2="10" />
                      </svg>
                    ),
                  },
                  {
                    title: "Penerbitan Kontrak PKS Elektronik",
                    desc: "Surat Perjanjian Kerja Sama (PKS) resmi langsung diterbitkan dan dapat diunduh sebagai PDF setelah pembayaran lunas.",
                    tone: "bg-[#dff3e8] text-[#17633c]",
                    icon: (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <path d="m9 15 2 2 4-4" />
                      </svg>
                    ),
                  },
                  {
                    title: "Pelacakan Transaksi & Berita Acara Lapangan",
                    desc: "Pantau riwayat perubahan status, terima notifikasi Web Push real-time, serta dokumentasi serah terima bersama petugas.",
                    tone: "bg-[#d7edf0] text-[#0a4a56]",
                    icon: (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                      </svg>
                    ),
                  },
                ].map((item, idx) => (
                  <div key={idx} className="p-5 sm:p-6 flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${item.tone}`}>
                      {item.icon}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-[#16222b]">{item.title}</h3>
                      <p className="text-xs sm:text-sm text-[#5a6b78] leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. 4-Stage Connected Process Strip */}
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a4a56] tracking-tight">
                Alur Penyewaan dalam 4 Tahap
              </h2>
              <p className="text-xs sm:text-sm text-[#5a6b78] mt-1">
                Proses jelas dari verifikasi akun hingga serah terima fasilitas di lokasi.
              </p>
            </div>
            <Link href="/daftar" className="text-xs font-bold text-[#0e6b7a] hover:underline shrink-0">
              Mulai Dari Langkah 1 →
            </Link>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
            <div className="hidden lg:block absolute top-6 left-8 right-8 h-px bg-[#c7d2da]" aria-hidden="true" />
            {[
              {
                step: "1",
                title: "Daftar & Verifikasi",
                desc: "Buat akun dan unggah KTP, NPWP, atau NIB untuk ditinjau Administrator.",
                badge: "bg-[#0a4a56] text-white",
              },
              {
                step: "2",
                title: "Pilih Aset & Tanggal",
                desc: "Periksa kalender ketersediaan aset di katalog dan ajukan periode sewa.",
                badge: "bg-[#0e6b7a] text-white",
              },
              {
                step: "3",
                title: "Persetujuan & Bayar",
                desc: "Setelah disetujui Admin, selesaikan invoice resmi melalui Xendit.",
                badge: "bg-[#f2a33a] text-[#16222b]",
              },
              {
                step: "4",
                title: "PKS & Serah Terima",
                desc: "Unduh kontrak PKS elektronik dan lakukan serah terima dengan petugas.",
                badge: "bg-[#17633c] text-white",
              },
            ].map((item) => (
              <div key={item.step} className="relative space-y-2.5">
                <span
                  className={`relative z-10 inline-grid place-items-center w-9 h-9 rounded-xl text-xs font-extrabold tabular-nums ring-4 ring-[#f4f7f9] ${item.badge}`}
                >
                  {item.step}
                </span>
                <h3 className="text-base font-bold text-[#16222b]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#5a6b78] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. FAQ Section */}
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-2xl font-extrabold text-[#0a4a56] tracking-tight">
                Pertanyaan Umum Penyewa
              </h2>
              <p className="text-xs sm:text-sm text-[#5a6b78] leading-relaxed">
                Hal-hal teknis yang sering ditanyakan mengenai verifikasi akun, perhitungan tarif, pembayaran Xendit, dan penerbitan PKS.
              </p>
              <div className="pt-1">
                <Link href="/katalog" className="text-xs font-bold text-[#0e6b7a] hover:underline">
                  Lihat Katalog &amp; Tarif Aset →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <HomeFaqAccordion />
            </div>
          </div>
        </section>

        {/* 7. Full-Width Closing CTA Band */}
        <section className="bg-[#0a4a56] text-white border-t border-white/10">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Jadwalkan penyewaan aset Anda hari ini.
              </h2>
              <p className="text-sm text-[#d7edf0]">
                Jelajahi katalog untuk melihat foto, spesifikasi, dan ketersediaan tanggal secara langsung, atau buat akun penyewa sekarang.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/katalog">
                <Button variant="accent" size="lg" className="px-6 py-3">
                  Jelajahi Katalog Aset
                </Button>
              </Link>
              <Link href="/daftar">
                <Button variant="outline-white" size="lg" className="px-6 py-3">
                  Daftar Akun Penyewa
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
