"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

export default function ReportFiltersAndActions({
  initialStartDate = "",
  initialEndDate = "",
  initialStatus = "semua",
}) {
  const router = useRouter();
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);
  const [status, setStatus] = useState(initialStatus);

  const buildQueryString = () => {
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    if (status && status !== "semua") params.set("status", status);
    return params.toString();
  };

  const handleApplyFilter = (e) => {
    e.preventDefault();
    const qs = buildQueryString();
    router.push(qs ? `/admin/laporan?${qs}` : "/admin/laporan");
  };

  const handleReset = () => {
    setStartDate("");
    setEndDate("");
    setStatus("semua");
    router.push("/admin/laporan");
  };

  const excelHref = (() => {
    const qs = buildQueryString();
    return qs ? `/api/admin/reports/excel?${qs}` : "/api/admin/reports/excel";
  })();

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4 print:hidden">
      <form
        onSubmit={handleApplyFilter}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-[11px] font-bold text-[#5a6b78] uppercase mb-1">
            Tanggal Mulai Sewa
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-[#d9e1e7] text-xs text-[#16222b] focus:outline-none focus:border-[#0e6b7a]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[#5a6b78] uppercase mb-1">
            Tanggal Selesai Sewa
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-[#d9e1e7] text-xs text-[#16222b] focus:outline-none focus:border-[#0e6b7a]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[#5a6b78] uppercase mb-1">
            Status Transaksi
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-[#d9e1e7] text-xs text-[#16222b] bg-white focus:outline-none focus:border-[#0e6b7a]"
          >
            <option value="semua">Semua Status</option>
            <option value="menunggu_persetujuan">Menunggu Persetujuan</option>
            <option value="disetujui">Disetujui (Menunggu Bayar)</option>
            <option value="sedang_disewa">Sedang Disewa</option>
            <option value="dikembalikan">Selesai / Dikembalikan</option>
            <option value="ditolak">Ditolak</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Button type="submit" variant="primary" size="sm" className="flex-1">
            Terapkan Filter
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleReset}>
            Reset
          </Button>
        </div>
      </form>

      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-[#5a6b78]">
          File Excel (.xlsx) berisi 3 sheet lengkap: <strong>Ringkasan Laporan</strong>,{" "}
          <strong>Rekap Per Unit Aset</strong>, dan <strong>Detail Transaksi</strong>.
        </p>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => window.print()}
          >
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect width="12" height="8" x="6" y="14" />
            </svg>
            <span>Cetak / PDF</span>
          </Button>
          <a href={excelHref} download>
            <Button type="button" variant="accent" size="sm" className="font-bold gap-1.5">
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              <span>Download Excel (.xlsx)</span>
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
