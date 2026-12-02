import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { createClient } from "@/lib/supabase/server";
import { getAdminFinancialReport } from "@/lib/db/reports";

const STATUS_LABEL = {
  menunggu_persetujuan: "Menunggu Persetujuan",
  disetujui: "Disetujui (Menunggu Bayar)",
  sedang_disewa: "Sedang Disewa",
  dikembalikan: "Selesai / Dikembalikan",
  ditolak: "Ditolak",
  dibatalkan: "Dibatalkan",
};

const PAYMENT_STATUS_LABEL = {
  dikonfirmasi: "Lunas (Dikonfirmasi)",
  menunggu_konfirmasi: "Menunggu Pembayaran",
  ditolak: "Gagal / Kedaluwarsa",
  belum_bayar: "Belum Ada Tagihan",
};

function formatDateId(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export async function GET(request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      return NextResponse.json(
        { error: "Akses ditolak: Hanya Administrator yang dapat mengunduh laporan." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate") || "";
    const endDate = searchParams.get("endDate") || "";
    const status = searchParams.get("status") || "semua";

    const report = await getAdminFinancialReport({ startDate, endDate, status });

    const wb = XLSX.utils.book_new();

    // Sheet 1: Ringkasan Eksekutif
    const summaryRows = [
      ["LAPORAN RINGKASAN PENYEWAAN & PENDAPATAN ASET — KELOMPOK 10"],
      ["Dicetak Pada", new Date().toLocaleString("id-ID")],
      ["Filter Periode", startDate || endDate ? `${startDate || "Awal"} s/d ${endDate || "Sekarang"}` : "Semua Periode"],
      ["Filter Status", status === "semua" ? "Semua Status" : STATUS_LABEL[status] || status],
      [],
      ["METRIK UTAMA", "NILAI"],
      ["Total Pendapatan Lunas (Uang Masuk)", report.summary.totalRevenueConfirmed],
      ["Total Nilai Sewa Disetujui / Aktif / Selesai", report.summary.totalBookedValue],
      ["Total Transaksi Sewa", report.summary.totalTransactions],
      ["Transaksi Lunas", report.summary.paidTransactionsCount],
      ["Total Unit Aset Disewa", report.summary.totalUnitsRented],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
    wsSummary["!cols"] = [{ wch: 44 }, { wch: 28 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, "Ringkasan Laporan");

    // Sheet 2: Rekap Per Unit Aset
    const assetHeader = [
      "No",
      "Kode Aset",
      "Nama Unit Aset",
      "Kategori",
      "Frekuensi Disewa",
      "Total Hari Sewa",
      "Pendapatan Lunas (Rp)",
      "Total Nilai Sewa (Rp)",
    ];
    const assetRows = report.assetSummary.map((a, idx) => [
      idx + 1,
      a.assetCode,
      a.assetName,
      a.categoryName,
      a.rentalCount,
      a.totalDays,
      a.confirmedRevenue,
      a.totalBookedValue,
    ]);
    const wsAssets = XLSX.utils.aoa_to_sheet([assetHeader, ...assetRows]);
    wsAssets["!cols"] = [
      { wch: 5 },
      { wch: 16 },
      { wch: 32 },
      { wch: 20 },
      { wch: 18 },
      { wch: 16 },
      { wch: 22 },
      { wch: 22 },
    ];
    XLSX.utils.book_append_sheet(wb, wsAssets, "Rekap Per Unit Aset");

    // Sheet 3: Detail Transaksi
    const txHeader = [
      "No",
      "Kode Transaksi",
      "Tanggal Pengajuan",
      "Nama Penyewa",
      "No. Telepon",
      "Unit Aset Disewa",
      "Tanggal Mulai",
      "Tanggal Selesai",
      "Durasi (Hari)",
      "Status Sewa",
      "Status Pembayaran",
      "Gateway / Provider",
      "Nomor PKS",
      "Total Tagihan (Rp)",
      "Uang Masuk Lunas (Rp)",
    ];
    const txRows = report.transactions.map((tx, idx) => [
      idx + 1,
      tx.code,
      formatDateId(tx.submittedAt),
      tx.renterName,
      tx.renterPhone,
      tx.unitNames,
      tx.startDate,
      tx.endDate,
      tx.rentalDays,
      STATUS_LABEL[tx.status] || tx.status,
      PAYMENT_STATUS_LABEL[tx.paymentStatus] || tx.paymentStatus,
      tx.paymentProvider,
      tx.contractNumber,
      tx.totalCost,
      tx.paidAmount,
    ]);
    const wsTx = XLSX.utils.aoa_to_sheet([txHeader, ...txRows]);
    wsTx["!cols"] = [
      { wch: 5 },
      { wch: 18 },
      { wch: 16 },
      { wch: 24 },
      { wch: 16 },
      { wch: 36 },
      { wch: 14 },
      { wch: 14 },
      { wch: 13 },
      { wch: 24 },
      { wch: 22 },
      { wch: 16 },
      { wch: 26 },
      { wch: 20 },
      { wch: 22 },
    ];
    XLSX.utils.book_append_sheet(wb, wsTx, "Detail Transaksi");

    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `Laporan_SewaAset_${dateStamp}.xlsx`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Error generating Excel report:", err.message);
    return NextResponse.json(
      { error: err.message || "Gagal membuat file Excel laporan." },
      { status: 500 }
    );
  }
}
