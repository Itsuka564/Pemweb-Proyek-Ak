"use client";

import { useState } from "react";

const FAQ_ITEMS = [
  {
    q: "Apa syarat sebelum bisa mengajukan penyewaan aset?",
    a: "Calon penyewa cukup mendaftarkan akun, lalu mengunggah dokumen identitas (KTP untuk perorangan atau NPWP/NIB untuk instansi/badan usaha) pada menu Verifikasi & Profil. Setelah disetujui Administrator, Anda dapat langsung mengajukan sewa.",
  },
  {
    q: "Bagaimana perhitungan hari sewa dan pencegahan bentrok jadwal?",
    a: "Sistem menghitung durasi berdasarkan hari kalender inklusif (tanggal mulai hingga tanggal selesai). Saat pengajuan disetujui, kalender aset otomatis mengunci tanggal sewa beserta hari buffer persiapan agar tidak terjadi pemesanan ganda.",
  },
  {
    q: "Metode pembayaran apa saja yang tersedia?",
    a: "Pembayaran diproses melalui Xendit Payment Gateway yang mendukung Virtual Account Bank (BCA, Mandiri, BNI, BRI), QRIS, e-Wallet, dan kartu kredit dengan verifikasi status lunas secara otomatis.",
  },
  {
    q: "Kapan Surat Perjanjian Kerja Sama (PKS) diterbitkan?",
    a: "Dokumen PKS elektronik bernomor resmi diterbitkan secara otomatis oleh sistem segera setelah pembayaran terkonfirmasi lunas, dan dapat langsung dilihat atau dicetak sebagai PDF dari halaman detail transaksi.",
  },
  {
    q: "Bisakah menyewa lebih dari satu aset dalam satu pengajuan?",
    a: "Ya. Melalui formulir Pengajuan Sewa Multi-Aset, Anda dapat memilih beberapa unit aset sekaligus untuk periode acara yang sama, lengkap dengan rincian kalkulasi tarif masing-masing unit.",
  },
];

export default function HomeFaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="divide-y divide-[#d9e1e7] border border-[#d9e1e7] rounded-2xl bg-white overflow-hidden">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={idx}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#fafcfd] transition-colors cursor-pointer"
            >
              <span className="text-sm font-bold text-[#16222b]">{item.q}</span>
              <svg
                className={`w-4 h-4 text-[#0e6b7a] shrink-0 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {isOpen && (
              <div className="px-6 pb-5 pt-0.5 text-xs sm:text-sm text-[#5a6b78] leading-relaxed">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
