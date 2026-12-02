import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AssetCard from "@/components/ui/AssetCard";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import HomeFaqAccordion from "@/components/home/HomeFaqAccordion";
import CatalogFilters from "./CatalogFilters";
import { getAssets, getAssetCategories } from "@/lib/db/assets";

export const metadata = {
  title: "Katalog Aset — SewaAset",
  description: "Daftar inventaris aset tanah, gedung pertemuan, dan ruangan yang dapat disewa.",
};

function formatRupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(number || 0);
}

function sortAssets(assets, sortKey) {
  const list = [...assets];
  switch (sortKey) {
    case "price_asc":
      return list.sort((a, b) => (a.dailyRate || 0) - (b.dailyRate || 0));
    case "price_desc":
      return list.sort((a, b) => (b.dailyRate || 0) - (a.dailyRate || 0));
    case "area_desc":
      return list.sort((a, b) => (Number(b.areaSize) || 0) - (Number(a.areaSize) || 0));
    case "name_asc":
      return list.sort((a, b) => (a.name || "").localeCompare(b.name || "", "id"));
    default:
      return list;
  }
}

async function CatalogContent({ searchParams }) {
  const params = await searchParams;
  const search = params?.search || "";
  const categoryId = params?.category || "";
  const location = params?.location || "";
  const sort = params?.sort || "default";

  const [rawAssets, categories, allAssets] = await Promise.all([
    getAssets({ search, categoryId, location }),
    getAssetCategories(),
    getAssets(),
  ]);

  const assets = sortAssets(rawAssets, sort);
  const isDefaultView = !search && !categoryId && !location && sort === "default";
  const featuredAsset = isDefaultView && assets.length > 0 ? assets[0] : null;

  const countByCategory = allAssets.reduce((acc, a) => {
    const key = a.categoryId || a.category;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-10">
      {/* Search, Sort & Category Chips */}
      <CatalogFilters categories={categories} />

      {/* Category Quick Exploration Strip (Actual Categories) */}
      {isDefaultView && categories.length > 0 && (
        <section className="space-y-3" aria-label="Eksplorasi kategori aset">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#0a4a56]">
              Eksplorasi Berdasarkan Kategori
            </h2>
            <span className="text-xs text-[#5a6b78] tabular-nums">
              {categories.length} kategori aktif
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {categories.map((cat) => {
              const count = countByCategory[cat.id] ?? countByCategory[cat.name] ?? 0;
              return (
                <Link
                  key={cat.id}
                  href={`/katalog?category=${cat.id}`}
                  className="bg-white border border-[#d9e1e7] hover:border-[#0e6b7a] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors group"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#16222b] group-hover:text-[#0e6b7a] truncate">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-[#5a6b78] truncate mt-0.5">
                      {cat.description || "Lihat unit tersedia"}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#eef7f8] text-[#0a4a56] text-[11px] font-bold tabular-nums shrink-0">
                    {count} unit
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Asset Spotlight (Editorial Highlight) */}
      {featuredAsset && (
        <section className="bg-white border border-[#d9e1e7] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <Link
            href={`/katalog/${featuredAsset.id}`}
            className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto lg:min-h-[300px] bg-[#eef7f8] overflow-hidden block group"
          >
            {featuredAsset.photo && featuredAsset.photo.startsWith("http") ? (
              <img
                src={featuredAsset.photo}
                alt={featuredAsset.name}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#0e6b7a]/55">
                <svg className="w-20 h-20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
                  <path d="M9 22v-4h6v4" />
                  <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                </svg>
              </div>
            )}
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-md bg-[#0a4a56] text-white text-xs font-bold">
                Aset Pilihan
              </span>
              <Badge status="tersedia">Siap Sewa</Badge>
            </div>
          </Link>

          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5a6b78]">
                <span className="font-mono font-bold text-[#0a4a56]">{featuredAsset.code}</span>
                <span>/</span>
                <span className="font-semibold text-[#0e6b7a]">{featuredAsset.category}</span>
              </div>
              <h2 className="text-2xl font-extrabold text-[#16222b] tracking-tight">
                <Link href={`/katalog/${featuredAsset.id}`} className="hover:text-[#0e6b7a] transition-colors">
                  {featuredAsset.name}
                </Link>
              </h2>
              <p className="text-sm text-[#5a6b78] leading-relaxed line-clamp-3">
                {featuredAsset.description ||
                  "Unit fasilitas siap operasional dengan kalender ketersediaan transparan, tarif resmi, dan dukungan kontrak PKS elektronik."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#16222b]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f4f7f9] border border-[#e9eff3]">
                  <svg className="w-3.5 h-3.5 text-[#0e6b7a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{featuredAsset.location}</span>
                </span>
                {featuredAsset.areaSize && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f4f7f9] border border-[#e9eff3] tabular-nums">
                    Luas {featuredAsset.areaSize} {featuredAsset.areaUnit || "m²"}
                  </span>
                )}
              </div>
            </div>

            <div className="pt-5 border-t border-[#e9eff3] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-baseline gap-4">
                <div>
                  <span className="text-xs text-[#5a6b78] block">Tarif Harian</span>
                  <span className="text-2xl font-black text-[#0a4a56] tabular-nums">
                    {formatRupiah(featuredAsset.dailyRate)}
                  </span>
                </div>
                {featuredAsset.monthlyRate && (
                  <div className="pl-4 border-l border-[#d9e1e7]">
                    <span className="text-xs text-[#5a6b78] block">Paket Bulanan</span>
                    <span className="text-base font-bold text-[#16222b] tabular-nums">
                      {formatRupiah(featuredAsset.monthlyRate)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <Link href={`/katalog/${featuredAsset.id}`}>
                  <Button variant="primary" size="md">
                    Lihat Jadwal
                  </Button>
                </Link>
                <Link href={`/penyewa/ajukan?assetId=${featuredAsset.id}`}>
                  <Button variant="accent" size="md">
                    Ajukan Sewa
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Result Count & Full Asset Grid */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#5a6b78] border-b border-[#d9e1e7] pb-3">
          <span>
            Menampilkan <strong className="text-[#0a4a56] tabular-nums">{assets.length}</strong> unit aset siap sewa
          </span>
          {(search || categoryId || location || (sort && sort !== "default")) && (
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#eef7f8] text-[#0a4a56] text-xs font-semibold border border-[#d7edf0]">
              Filter pencarian aktif
            </span>
          )}
        </div>

        {assets.length === 0 ? (
          <div className="bg-white border border-[#d9e1e7] rounded-2xl p-14 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#f4f7f9] text-[#5a6b78] grid place-items-center mx-auto border border-[#e9eff3]">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-[#16222b]">
              Tidak ada aset yang sesuai kriteria
            </h3>
            <p className="text-xs sm:text-sm text-[#5a6b78] max-w-md mx-auto leading-relaxed">
              Coba ubah kata kunci pencarian atau pilih kategori lain untuk melihat seluruh unit aset yang tersedia.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-7">
            {assets.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-32 bg-white border border-[#d9e1e7] rounded-2xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-7">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white border border-[#d9e1e7] rounded-2xl overflow-hidden">
            <div className="aspect-[16/10] bg-slate-200" />
            <div className="p-6 space-y-3">
              <div className="h-3 bg-slate-200 rounded w-1/3" />
              <div className="h-5 bg-slate-200 rounded w-3/4" />
              <div className="h-10 bg-slate-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CatalogPage({ searchParams }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f9]">
      <Navbar />

      {/* Editorial Catalog Header */}
      <section className="bg-white border-b border-[#d9e1e7]">
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0a4a56] tracking-tight">
              Katalog Aset Sewa
            </h1>
            <p className="text-sm text-[#5a6b78] leading-relaxed">
              Jelajahi inventaris gedung pertemuan, lahan terbuka, dan ruang operasional. Periksa spesifikasi fisik, tarif harian resmi, dan kalender ketersediaan sebelum mengajukan sewa.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/penyewa/ajukan">
              <Button variant="accent" size="md" className="px-5 py-2.5">
                Ajukan Sewa Multi-Aset
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-14">
        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogContent searchParams={searchParams} />
        </Suspense>

        {/* Panduan Memilih & Menyewa Aset */}
        <section className="bg-white border border-[#d9e1e7] rounded-2xl p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="text-2xl font-extrabold text-[#0a4a56] tracking-tight">
                Panduan Memilih &amp; Menyewa Aset
              </h2>
              <p className="text-sm text-[#5a6b78] leading-relaxed">
                Pastikan pengajuan Anda disetujui lebih cepat dengan memeriksa ketersediaan tanggal, spesifikasi ruang, dan kelengkapan dokumen akun sebelum mengirim permohonan.
              </p>
              <div className="pt-2">
                <Link href="/penyewa/verifikasi">
                  <Button variant="outline" size="sm">
                    Cek Status Verifikasi Akun
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#e9eff3] border border-[#e9eff3] rounded-xl bg-[#fafcfd]">
              <div className="p-5 flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-lg bg-[#0a4a56] text-white text-xs font-bold grid place-items-center shrink-0 tabular-nums">
                  1
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#16222b]">Periksa Kalender &amp; Buffer Persiapan</h3>
                  <p className="text-xs text-[#5a6b78] mt-1 leading-relaxed">
                    Buka halaman detail aset untuk melihat tanggal yang sudah terblokir. Sistem otomatis menyertakan hari persiapan sebelum dan sesudah sewa.
                  </p>
                </div>
              </div>
              <div className="p-5 flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-lg bg-[#0e6b7a] text-white text-xs font-bold grid place-items-center shrink-0 tabular-nums">
                  2
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#16222b]">Pilih Satu atau Beberapa Unit Sekaligus</h3>
                  <p className="text-xs text-[#5a6b78] mt-1 leading-relaxed">
                    Untuk acara besar yang membutuhkan gedung beserta area parkir atau ruang pendukung, gunakan formulir pengajuan multi-aset.
                  </p>
                </div>
              </div>
              <div className="p-5 flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-lg bg-[#f2a33a] text-[#16222b] text-xs font-extrabold grid place-items-center shrink-0 tabular-nums">
                  3
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#16222b]">Selesaikan Invoice Xendit &amp; Unduh PKS</h3>
                  <p className="text-xs text-[#5a6b78] mt-1 leading-relaxed">
                    Setelah Admin menyetujui pengajuan, bayar tagihan sebelum tenggat waktu berakhir agar kontrak PKS resmi langsung diterbitkan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Singkat & Closing CTA */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-[#0a4a56] tracking-tight">
                Pertanyaan Umum Katalog
              </h2>
              <p className="text-xs sm:text-sm text-[#5a6b78] leading-relaxed">
                Informasi ringkas mengenai syarat penyewaan, perhitungan hari kalender, pembayaran Xendit, dan kontrak PKS.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0a4a56] text-white space-y-3">
              <h3 className="text-base font-extrabold text-white">
                Sudah menemukan aset yang sesuai?
              </h3>
              <p className="text-xs text-[#d7edf0] leading-relaxed">
                Ajukan jadwal sewa sekarang atau lengkapi verifikasi identitas akun penyewa Anda.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link href="/penyewa/ajukan">
                  <Button variant="accent" size="sm">
                    Ajukan Sewa Sekarang
                  </Button>
                </Link>
                <Link href="/penyewa/dashboard">
                  <Button variant="outline-white" size="sm">
                    Buka Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <HomeFaqAccordion />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
