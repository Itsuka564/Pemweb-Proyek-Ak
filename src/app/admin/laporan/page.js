import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { getAdminFinancialReport } from "@/lib/db/reports";
import ReportFiltersAndActions from "./ReportFiltersAndActions";

export const metadata = {
  title: "Laporan & Cetak Excel — Admin SewaAset",
  description:
    "Ringkasan pendapatan sewa, rekapitulasi per unit aset, dan ekspor laporan Microsoft Excel (.xlsx).",
};

function formatRupiah(val) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val || 0);
}

function formatDate(isoString) {
  if (!isoString) return "-";
  return new Date(isoString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

async function AdminReportContent({ searchParamsPromise }) {
  await connection();
  const params = await searchParamsPromise;
  const startDate = params?.startDate || "";
  const endDate = params?.endDate || "";
  const status = params?.status || "semua";

  const report = await getAdminFinancialReport({ startDate, endDate, status });
  const { summary, assetSummary, transactions } = report;

  return (
    <div className="space-y-6">
      <ReportFiltersAndActions
        initialStartDate={startDate}
        initialEndDate={endDate}
        initialStatus={status}
      />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 rounded-xl shadow-xs" bodyClassName="p-5">
          <span className="text-[11px] font-bold text-[#5a6b78] uppercase tracking-wider block">
            Uang Masuk (Lunas)
          </span>
          <span className="text-2xl font-black text-emerald-700 block mt-2">
            {formatRupiah(summary.totalRevenueConfirmed)}
          </span>
          <p className="text-[11px] text-[#5a6b78] mt-1">
            Dari {summary.paidTransactionsCount} transaksi terkonfirmasi lunas
          </p>
        </Card>

        <Card className="border-slate-200 rounded-xl shadow-xs" bodyClassName="p-5">
          <span className="text-[11px] font-bold text-[#5a6b78] uppercase tracking-wider block">
            Total Nilai Sewa Aktif
          </span>
          <span className="text-2xl font-black text-[#0a4a56] block mt-2">
            {formatRupiah(summary.totalBookedValue)}
          </span>
          <p className="text-[11px] text-[#5a6b78] mt-1">
            Transaksi disetujui, sedang disewa, &amp; selesai
          </p>
        </Card>

        <Card className="border-slate-200 rounded-xl shadow-xs" bodyClassName="p-5">
          <span className="text-[11px] font-bold text-[#5a6b78] uppercase tracking-wider block">
            Total Transaksi
          </span>
          <span className="text-2xl font-black text-[#0a4a56] block mt-2">
            {summary.totalTransactions}
          </span>
          <p className="text-[11px] text-[#5a6b78] mt-1">
            Sesuai filter periode &amp; status saat ini
          </p>
        </Card>

        <Card className="border-slate-200 rounded-xl shadow-xs" bodyClassName="p-5">
          <span className="text-[11px] font-bold text-[#5a6b78] uppercase tracking-wider block">
            Total Unit Disewa
          </span>
          <span className="text-2xl font-black text-[#0a4a56] block mt-2">
            {summary.totalUnitsRented} Unit
          </span>
          <p className="text-[11px] text-[#5a6b78] mt-1">
            Akumulasi unit pada sewa disetujui/aktif/selesai
          </p>
        </Card>
      </div>

      {/* Tabel 1: Rekapitulasi Per Unit Aset */}
      <Card
        title="Rekapitulasi Unit Aset yang Disewa"
        subtitle="Daftar unit aset beserta frekuensi penyewaan dan total pendapatan masing-masing unit"
      >
        {assetSummary.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#5a6b78]">
            Belum ada data unit aset yang disewa untuk filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-5 -my-2">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#d9e1e7] bg-slate-50 text-[#5a6b78] uppercase text-[10px] font-bold">
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Nama Unit Aset</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4 text-center">Frekuensi</th>
                  <th className="py-3 px-4 text-center">Total Hari</th>
                  <th className="py-3 px-4 text-right">Total Nilai Sewa</th>
                  <th className="py-3 px-4 text-right">Uang Masuk (Lunas)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d9e1e7]">
                {assetSummary.map((item) => (
                  <tr key={item.assetId} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-[#0a4a56]">
                      {item.assetCode}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#16222b]">
                      {item.assetName}
                    </td>
                    <td className="py-3 px-4 text-[#5a6b78]">{item.categoryName}</td>
                    <td className="py-3 px-4 text-center font-bold">{item.rentalCount}x</td>
                    <td className="py-3 px-4 text-center">{item.totalDays} hari</td>
                    <td className="py-3 px-4 text-right font-semibold text-[#16222b]">
                      {formatRupiah(item.totalBookedValue)}
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-emerald-700">
                      {formatRupiah(item.confirmedRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Tabel 2: Rincian Transaksi */}
      <Card
        title="Rincian Transaksi & Pembayaran"
        subtitle="Detail seluruh transaksi sewa yang termasuk dalam laporan ini"
      >
        {transactions.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#5a6b78]">
            Tidak ada transaksi ditemukan untuk filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-5 -my-2">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#d9e1e7] bg-slate-50 text-[#5a6b78] uppercase text-[10px] font-bold">
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Penyewa</th>
                  <th className="py-3 px-4">Unit Aset</th>
                  <th className="py-3 px-4">Periode</th>
                  <th className="py-3 px-4">Status Sewa</th>
                  <th className="py-3 px-4">Pembayaran</th>
                  <th className="py-3 px-4 text-right">Tagihan</th>
                  <th className="py-3 px-4 text-right">Uang Masuk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d9e1e7]">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold">
                      <Link
                        href={`/admin/pengajuan/${tx.id}`}
                        className="text-[#0e6b7a] hover:underline"
                      >
                        {tx.code}
                      </Link>
                      <span className="block text-[10px] font-normal text-[#5a6b78]">
                        {formatDate(tx.submittedAt)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-[#16222b] block">
                        {tx.renterName}
                      </span>
                      <span className="text-[10px] text-[#5a6b78]">{tx.renterPhone}</span>
                    </td>
                    <td className="py-3 px-4 max-w-xs text-[#16222b]">
                      {tx.unitNames}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-[#5a6b78]">
                      {tx.startDate} s/d {tx.endDate}
                      <span className="block text-[10px]">({tx.rentalDays} hari)</span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={tx.status} />
                    </td>
                    <td className="py-3 px-4">
                      {tx.paymentStatus === "dikonfirmasi" ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Lunas ({tx.paymentProvider})
                        </span>
                      ) : tx.paymentStatus === "menunggu_konfirmasi" ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                          Menunggu Bayar
                        </span>
                      ) : (
                        <span className="text-[10px] text-[#5a6b78]">
                          {tx.paymentStatus}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold">
                      {formatRupiah(tx.totalCost)}
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-emerald-700">
                      {tx.paidAmount > 0 ? formatRupiah(tx.paidAmount) : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function AdminLaporanPage({ searchParams }) {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0a4a56]">
          Laporan Keuangan &amp; Cetak Excel
        </h1>
        <p className="text-xs text-[#5a6b78] mt-1">
          Pantau unit aset yang disewa, total uang masuk terverifikasi, dan unduh laporan resmi format Microsoft Excel (.xlsx).
        </p>
      </div>

      <Suspense
        fallback={
          <div className="p-12 text-center text-xs text-[#5a6b78] bg-white rounded-xl border border-slate-200">
            Memuat data laporan keuangan...
          </div>
        }
      >
        <AdminReportContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
