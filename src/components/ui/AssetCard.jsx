"use client";

import Link from "next/link";
import Badge from "@/components/ui/Badge";

function AssetPlaceholder({ category = "", name = "", className = "w-14 h-14 text-[#0e6b7a]/60" }) {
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

export default function AssetCard({ asset }) {
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(number);
  };

  return (
    <article className="bg-white border border-[#d9e1e7] rounded-2xl overflow-hidden flex flex-col justify-between group hover:border-[#0e6b7a]/60 hover:shadow-lg transition-all duration-200">
      <div>
        {/* Dominant Visual Media */}
        <Link
          href={`/katalog/${asset.id}`}
          className="block relative aspect-[16/10] bg-[#eef7f8] overflow-hidden"
        >
          {asset.photo && asset.photo.startsWith("http") ? (
            <img
              src={asset.photo}
              alt={asset.name}
              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <AssetPlaceholder
                category={asset.category}
                name={asset.name}
                className="w-16 h-16 text-[#0e6b7a]/60 group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          )}
          <div className="absolute top-3.5 left-3.5">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-white/95 text-[#0a4a56] text-xs font-bold border border-[#d9e1e7]">
              {asset.category}
            </span>
          </div>
          <div className="absolute top-3.5 right-3.5">
            <Badge status={asset.status === "siap" ? "tersedia" : asset.status} />
          </div>
        </Link>

        {/* Body */}
        <div className="p-6 space-y-3.5">
          <div className="space-y-1">
            <span className="text-[11px] font-mono font-semibold text-[#5a6b78]">
              {asset.code}
            </span>
            <h3 className="text-lg font-extrabold text-[#16222b] group-hover:text-[#0e6b7a] transition-colors line-clamp-1">
              <Link href={`/katalog/${asset.id}`}>{asset.name}</Link>
            </h3>
          </div>

          {asset.description && (
            <p className="text-xs text-[#5a6b78] line-clamp-2 leading-relaxed">
              {asset.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#5a6b78]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f4f7f9] border border-[#e9eff3] min-w-0 max-w-full">
              <svg className="w-3.5 h-3.5 text-[#0e6b7a] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="truncate font-medium text-[#16222b]">{asset.location}</span>
            </span>

            {asset.areaSize && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f4f7f9] border border-[#e9eff3] tabular-nums shrink-0 font-medium text-[#16222b]">
                <svg className="w-3.5 h-3.5 text-[#0e6b7a] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 3H3v18h18V3Z" />
                  <path d="M9 3v18" />
                  <path d="M3 9h6" />
                </svg>
                <span>
                  {asset.areaSize} {asset.areaUnit || "m²"}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Price & CTA */}
      <div className="px-6 py-4 border-t border-[#e9eff3] bg-[#fafcfd] flex items-center justify-between gap-3">
        <div>
          <span className="text-[11px] text-[#5a6b78] block">Tarif Sewa</span>
          <p className="text-lg font-black text-[#0a4a56] tabular-nums leading-tight">
            {formatRupiah(asset.dailyRate)}
            <span className="text-xs font-medium text-[#5a6b78]"> / hari</span>
          </p>
        </div>

        <Link
          href={`/katalog/${asset.id}`}
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0a4a56] text-white hover:bg-[#0e6b7a] transition-colors shrink-0"
        >
          Lihat Jadwal
        </Link>
      </div>
    </article>
  );
}
