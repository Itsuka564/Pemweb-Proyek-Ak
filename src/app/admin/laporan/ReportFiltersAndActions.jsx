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
            onClick={() => window.print()}
          >
            🖨️ Cetak / PDF
          </Button>
          <a href={excelHref} download>
            <Button type="button" variant="accent" size="sm" className="font-bold">
              📥 Download Excel (.xlsx)
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
