"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";

export default function ContractViewModal({
  contract,
  transaction,
  renter,
  transactionCode,
  renterName,
}) {
  const [isOpen, setIsOpen] = useState(false);

  if (!contract) return null;

  const code = transaction?.code || transactionCode || "-";
  const startDate = transaction?.startDate || "-";
  const endDate = transaction?.endDate || "-";
  const rentalDays = transaction?.rentalDays || 1;
  const totalCost = transaction?.totalCost || 0;
  const renterFullName = renter?.full_name || renterName || "Penyewa Terdaftar";

  const formatDate = (isoString) => {
    if (!isoString) return "-";
    return new Date(isoString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatRupiah = (val) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <>
      <Button
        variant="primary"
        size="sm"
        className="font-bold gap-1.5"
        onClick={() => setIsOpen(true)}
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" x2="8" y1="13" y2="13" />
          <line x1="16" x2="8" y1="17" y2="17" />
        </svg>
        <span>Lihat Surat Perjanjian (PKS)</span>
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto border border-[#d9e1e7]">
            {/* Header Surat */}
            <div className="text-center border-b-2 border-[#0a4a56] pb-5 space-y-1">
              <img
                src="/logo.png"
                alt="SewaAset"
                className="h-12 w-auto rounded-xl object-contain mx-auto mb-1"
              />
              <h2 className="text-lg font-black text-[#0a4a56] tracking-tight uppercase">
                SURAT PERJANJIAN KERJA SAMA (PKS) PENYEWAAN ASET
              </h2>
              <p className="text-xs font-mono font-bold text-[#5a6b78]">
                Nomor: {contract.contractNumber}
              </p>
            </div>

            {/* Isi Kontrak */}
            <div className="space-y-4 text-xs text-[#16222b] leading-relaxed">
              <p>
                Pada hari ini, tanggal <strong>{formatDate(contract.generatedAt)}</strong>, telah dibuat dan disepakati perjanjian sewa menyewa aset antara:
              </p>

              <div className="p-3 bg-slate-50 border border-[#d9e1e7] rounded-lg space-y-1">
                <p>
                  <strong>PIHAK PERTAMA (PENGELOLA ASET):</strong> Entitas Pengelola Aset Daerah / Perusahaan.
                </p>
                <p>
                  <strong>PIHAK KEDUA (PENYEWA):</strong> {renterFullName}.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-[#0a4a56] uppercase text-[11px] border-b pb-1">
                  Pasal 1 — Objek dan Periode Penyewaan
                </h4>
                <p>
                  PIHAK PERTAMA menyetujui untuk menyewakan aset kepada PIHAK KEDUA dengan rincian:
                </p>
                <ul className="list-disc list-inside space-y-1 pl-2">
                  <li>Kode Transaksi: <strong>{code}</strong></li>
                  <li>Periode Sewa Inklusif: <strong>{startDate}</strong> s/d <strong>{endDate}</strong> ({rentalDays} hari kalender).</li>
                  <li>Total Biaya Sewa: <strong>{formatRupiah(totalCost)}</strong> (Lunas diverifikasi).</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-[#0a4a56] uppercase text-[11px] border-b pb-1">
                  Pasal 2 — Hak dan Kewajiban Para Pihak
                </h4>
                <ol className="list-decimal list-inside space-y-1 pl-2">
                  <li>PIHAK KEDUA wajib memelihara kebersihan, ketertiban, dan keutuhan fasilitas selama masa sewa.</li>
                  <li>Serah terima kunci dan fasilitas aset dilakukan bersama Petugas Lapangan resmi yang ditugaskan.</li>
                  <li>Pemeriksaan akhir (pengembalian) akan mencatat kondisi fisik aset. Segala kerusakan atau kehilangan menjadi tanggung jawab PIHAK KEDUA.</li>
                </ol>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-950 text-[11px]">
                Surat perjanjian ini sah dan diterbitkan secara elektronik oleh SewaAset Kelompok 10 setelah pembayaran dinyatakan lunas.
              </div>
            </div>

            {/* Tombol Aksi */}
            <div className="flex items-center justify-between pt-4 border-t border-[#d9e1e7]">
              <span className="text-[11px] text-[#5a6b78]">
                Status PKS: <strong className="text-emerald-700 uppercase">{contract.status}</strong>
              </span>

              <div className="flex gap-2">
                <Button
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
                  <span>Cetak / Simpan PDF</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                >
                  Tutup
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
