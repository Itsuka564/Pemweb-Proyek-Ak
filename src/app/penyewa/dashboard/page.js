import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import AssetCard from "@/components/ui/AssetCard";
import PushNotificationButton from "@/components/ui/PushNotificationButton";
import { getRenterTransactions } from "@/lib/db/transactions";
import { getPopularAssets } from "@/lib/db/assets";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Dashboard Penyewa — SewaAset",
  description: "Ringkasan pengajuan sewa, tindakan yang perlu dilakukan, jadwal aktif, dan riwayat penyewaan aset.",
};

function formatRupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(number || 0);
}

function formatDateTime(isoString) {
  if (!isoString) return "-";
  return new Date(isoString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function RenterDashboardContent() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/masuk?redirect=/penyewa/dashboard");
  }

  const [{ data: profile }, { data: verification }, transactions, recommendedAssets] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, phone, address")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("user_verifications")
        .select("id, status, document_type, submitted_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      getRenterTransactions(user.id),
      getPopularAssets(3),
    ]);

  const countMenunggu = transactions.filter((t) => t.status === "menunggu_persetujuan").length;
  const countDisetujui = transactions.filter(
    (t) => t.status === "disetujui" || t.status === "menunggu_pembayaran"
  ).length;
  const countDisewa = transactions.filter(
    (t) => t.status === "sedang_disewa" || t.status === "dibayar"
  ).length;
  const countSelesai = transactions.filter(
    (t) => t.status === "dikembalikan" || t.status === "selesai"
  ).length;

  const awaitingPaymentList = transactions.filter(
    (t) => t.status === "disetujui" || t.status === "menunggu_pembayaran"
  );
  const activeOrUpcomingList = transactions.filter(
    (t) =>
      t.status === "sedang_disewa" ||
      t.status === "dibayar" ||
      t.status === "disetujui" ||
      t.status === "menunggu_pembayaran"
  );
  const recentActivity = transactions.slice(0, 5);

  const needsVerification = !verification || verification.status !== "disetujui";
  const displayName = profile?.full_name || user.email?.split("@")[0] || "Penyewa";

  return (
    <div className="space-y-8">
      {/* 1. Welcome Banner + Account Status + Web Push */}
      <section className="bg-[#0a4a56] text-white rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold text-[#d7edf0]">Status Akun:</span>
              {verification ? (
                <Badge status={verification.status} />
              ) : (
                <Badge variant="warn">Belum Verifikasi Berkas</Badge>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Selamat datang, {displayName}
            </h1>
            <p className="text-xs sm:text-sm text-[#d7edf0] max-w-2xl leading-relaxed">
              Pantau pengajuan sewa, selesaikan pembayaran tagihan, unduh kontrak PKS, dan aktifkan pemberitahuan untuk setiap pembaruan status sewa Anda.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <PushNotificationButton />
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/penyewa/ajukan">
                <Button variant="accent" size="sm" className="px-4 py-2">
                  Ajukan Sewa Baru
                </Button>
              </Link>
              <Link href="/penyewa/verifikasi">
                <Button variant="outline-white" size="sm" className="px-4 py-2">
                  Profil &amp; Verifikasi
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. KPI Summary Strip (Actual Data) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#d9e1e7] rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-[#5a6b78] block">Menunggu Review</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#7a5200] tabular-nums mt-1 block">
              {String(countMenunggu).padStart(2, "0")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#fff0cc] text-[#7a5200] grid place-items-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
        </div>

        <div className="bg-white border border-[#d9e1e7] rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-[#5a6b78] block">Siap Dibayar</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#0e6b7a] tabular-nums mt-1 block">
              {String(countDisetujui).padStart(2, "0")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#d7edf0] text-[#0a4a56] grid place-items-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="20" height="14" x="2" y="5" rx="2" />
              <line x1="2" x2="22" y1="10" y2="10" />
            </svg>
          </div>
        </div>

        <div className="bg-white border border-[#d9e1e7] rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-[#5a6b78] block">Sedang Disewa</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1f4f8f] tabular-nums mt-1 block">
              {String(countDisewa).padStart(2, "0")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#dce9f8] text-[#1f4f8f] grid place-items-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="16" height="20" x="4" y="2" rx="2" />
              <path d="M9 22v-4h6v4" />
            </svg>
          </div>
        </div>

        <div className="bg-white border border-[#d9e1e7] rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-[#5a6b78] block">Selesai</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#17633c] tabular-nums mt-1 block">
              {String(countSelesai).padStart(2, "0")}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#dff3e8] text-[#17633c] grid place-items-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
        </div>
      </section>

      {/* 3. Tindakan yang Perlu Dilakukan Penyewa */}
      <section className="space-y-3" aria-label="Tindakan yang perlu dilakukan">
        <h2 className="text-base font-extrabold text-[#0a4a56]">
          Tindakan yang Perlu Dilakukan
        </h2>

        {!needsVerification && awaitingPaymentList.length === 0 ? (
          <div className="p-4 sm:p-5 rounded-2xl bg-[#dff3e8]/70 border border-[#b8e4cd] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#17633c]">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span>
                Akun terverifikasi dan tidak ada tagihan yang tertunda saat ini.
              </span>
            </div>
            <Link href="/katalog" className="font-bold underline shrink-0">
              Jelajahi Katalog Aset
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {needsVerification && (
              <div className="p-4 sm:p-5 rounded-2xl bg-[#fff0cc] border border-[#fde199] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#7a5200]">
                    {verification?.status === "menunggu"
                      ? "Verifikasi Identitas Sedang Ditinjau Admin"
                      : "Lengkapi Verifikasi Identitas (KTP / NPWP / NIB)"}
                  </p>
                  <p className="text-xs text-[#7a5200]/90">
                    {verification?.status === "menunggu"
                      ? "Berkas Anda sudah masuk antrean review. Anda dapat memantau statusnya di halaman profil."
                      : "Unggah dokumen identitas resmi agar akun Anda dapat mengajukan penyewaan aset."}
                  </p>
                </div>
                <Link href="/penyewa/verifikasi" className="shrink-0">
                  <Button variant="accent" size="sm">
                    {verification?.status === "menunggu" ? "Cek Status Berkas" : "Unggah Dokumen"}
                  </Button>
                </Link>
              </div>
            )}

            {awaitingPaymentList.map((tx) => (
              <div
                key={tx.id}
                className="p-4 sm:p-5 rounded-2xl bg-white border border-[#0e6b7a]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#0a4a56]">{tx.code}</span>
                    <Badge status={tx.status} />
                  </div>
                  <p className="text-sm font-bold text-[#16222b]">
                    Tagihan Siap Dibayar: {tx.assetNames}
                  </p>
                  <p className="text-xs text-[#5a6b78] tabular-nums">
                    Total {formatRupiah(tx.totalCost)}
                    {tx.paymentDueAt ? ` — Batas bayar ${formatDateTime(tx.paymentDueAt)} WIB` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link href={`/penyewa/transaksi/${tx.id}`}>
                    <Button variant="outline" size="sm">Detail</Button>
                  </Link>
                  <Link href={`/penyewa/pembayaran/${tx.id}`}>
                    <Button variant="accent" size="sm">Bayar Sekarang</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Penyewaan Aktif & Jadwal Mendatang + Aktivitas Terbaru (12-col Split) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <Card
            title="Penyewaan Aktif &amp; Jadwal Mendatang"
            subtitle="Transaksi yang sedang berjalan atau menunggu serah terima unit."
            className="rounded-2xl border-[#d9e1e7]"
          >
            {activeOrUpcomingList.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#f4f7f9] text-[#5a6b78] grid place-items-center mx-auto border border-[#e9eff3]">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="18" height="18" x="3" y="4" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                </div>
                <h3 className="text-sm font-bold text-[#16222b]">
                  Belum ada jadwal penyewaan aktif
                </h3>
                <p className="text-xs text-[#5a6b78] max-w-sm mx-auto leading-relaxed">
                  Pilih aset dari katalog dan tentukan tanggal sewa untuk melihat jadwal aktif Anda di sini.
                </p>
                <div className="pt-1">
                  <Link href="/katalog">
                    <Button variant="primary" size="sm">
                      Cari Aset di Katalog
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {activeOrUpcomingList.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-4 rounded-xl bg-[#fafcfd] border border-[#e9eff3] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#0a4a56]">{tx.code}</span>
                        <Badge status={tx.status} />
                      </div>
                      <h4 className="text-sm font-bold text-[#16222b] truncate">{tx.assetNames}</h4>
                      <p className="text-xs text-[#5a6b78] tabular-nums">
                        Periode: {tx.startDate} s/d {tx.endDate} ({tx.rentalDays} hari)
                      </p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="text-sm font-extrabold text-[#0a4a56] tabular-nums">
                        {formatRupiah(tx.totalCost)}
                      </span>
                      <Link href={`/penyewa/transaksi/${tx.id}`}>
                        <Button variant="outline" size="sm">
                          Detail &amp; PKS
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-4">
          <Card
            title="Aktivitas Terbaru"
            subtitle="5 transaksi terakhir Anda"
            className="rounded-2xl border-[#d9e1e7]"
          >
            {recentActivity.length === 0 ? (
              <p className="text-xs text-[#5a6b78] py-4">
                Belum ada aktivitas pengajuan tercatat.
              </p>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((tx) => (
                  <Link
                    key={tx.id}
                    href={`/penyewa/transaksi/${tx.id}`}
                    className="block p-3 rounded-xl hover:bg-[#fafcfd] border border-transparent hover:border-[#e9eff3] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-[#0a4a56]">{tx.code}</span>
                      <Badge status={tx.status} />
                    </div>
                    <p className="text-xs font-semibold text-[#16222b] truncate mt-1">
                      {tx.assetNames}
                    </p>
                    <span className="text-[11px] text-[#5a6b78] tabular-nums block mt-0.5">
                      {formatDateTime(tx.submittedAt)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </section>

      {/* 5. Full Transaction History Table */}
      <Card
        title="Riwayat Lengkap Pengajuan &amp; Transaksi"
        subtitle="Daftar seluruh penyewaan aset yang pernah Anda ajukan."
        className="rounded-2xl border-[#d9e1e7]"
        action={
          <Link href="/penyewa/ajukan">
            <Button variant="accent" size="sm">
              Ajukan Sewa Baru
            </Button>
          </Link>
        }
      >
        {transactions.length === 0 ? (
          <div className="text-center py-10 space-y-3">
            <h4 className="text-sm font-bold text-[#16222b]">Belum ada riwayat transaksi</h4>
            <p className="text-xs text-[#5a6b78] max-w-sm mx-auto">
              Seluruh pengajuan sewa, pembayaran, dan kontrak PKS Anda akan tercatat rapi di tabel ini.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto -mx-5 -mb-5">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#fafcfd] border-y border-[#e9eff3] text-[#5a6b78]">
                  <tr>
                    <th className="px-5 py-3 font-bold">Kode Transaksi</th>
                    <th className="px-5 py-3 font-bold">Aset yang Disewa</th>
                    <th className="px-5 py-3 font-bold">Periode Sewa</th>
                    <th className="px-5 py-3 font-bold text-right">Total Biaya</th>
                    <th className="px-5 py-3 font-bold">Status</th>
                    <th className="px-5 py-3 font-bold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9eff3]">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#fafcfd] transition-colors">
                      <td className="px-5 py-4 font-mono font-bold text-[#0a4a56] whitespace-nowrap">
                        {tx.code}
                      </td>
                      <td className="px-5 py-4 max-w-xs">
                        <span className="font-bold text-[#16222b] block truncate">{tx.assetNames}</span>
                        <span className="text-[11px] text-[#5a6b78] tabular-nums">{tx.itemCount} unit aset</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-[#5a6b78] tabular-nums">
                        <div>{tx.startDate} s/d {tx.endDate}</div>
                        <span className="text-[11px] font-semibold text-[#16222b]">{tx.rentalDays} hari</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-right font-extrabold text-[#16222b] tabular-nums">
                        {formatRupiah(tx.totalCost)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <Badge status={tx.status} />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-right">
                        <Link href={`/penyewa/transaksi/${tx.id}`}>
                          <Button variant="outline" size="sm" className="text-xs py-1.5 px-3">
                            Detail
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-[#e9eff3] -mx-5 -mb-5">
              {transactions.map((tx) => (
                <div key={tx.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono font-bold text-[#0a4a56] block">{tx.code}</span>
                      <h4 className="text-sm font-bold text-[#16222b] mt-0.5">{tx.assetNames}</h4>
                    </div>
                    <Badge status={tx.status} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#5a6b78] tabular-nums">
                    <span>{tx.startDate} s/d {tx.endDate} ({tx.rentalDays} hr)</span>
                    <span className="font-extrabold text-[#16222b]">{formatRupiah(tx.totalCost)}</span>
                  </div>
                  <Link href={`/penyewa/transaksi/${tx.id}`} className="block">
                    <Button variant="outline" size="sm" className="w-full py-2">
                      Lihat Detail Transaksi
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* 6. Eksplorasi Aset dari Katalog */}
      {recommendedAssets.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#d9e1e7] pb-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#0a4a56]">
                Eksplorasi Aset Tersedia di Katalog
              </h2>
              <p className="text-xs sm:text-sm text-[#5a6b78] mt-0.5">
                Unit siap sewa yang dapat Anda jadwalkan untuk kegiatan berikutnya.
              </p>
            </div>
            <Link href="/katalog" className="text-xs font-bold text-[#0e6b7a] hover:underline shrink-0">
              Lihat Semua Katalog →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {recommendedAssets.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
        </section>
      )}

      {/* 7. Panduan & Bantuan Penyewaan */}
      <section className="bg-white border border-[#d9e1e7] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#0a4a56]">
            Panduan &amp; Bantuan Penyewaan
          </h2>
          <Link href="/katalog" className="text-xs font-bold text-[#0e6b7a] hover:underline">
            Buka Katalog Aset →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          <div className="p-4 rounded-xl bg-[#fafcfd] border border-[#e9eff3] space-y-1.5">
            <h3 className="font-bold text-sm text-[#16222b]">Pembayaran via Xendit</h3>
            <p className="text-[#5a6b78] leading-relaxed">
              Setelah pengajuan disetujui Admin, buka detail transaksi dan klik <strong>Bayar Sekarang</strong> untuk memilih Virtual Account, QRIS, atau e-Wallet.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#fafcfd] border border-[#e9eff3] space-y-1.5">
            <h3 className="font-bold text-sm text-[#16222b]">Dokumen Kontrak PKS</h3>
            <p className="text-[#5a6b78] leading-relaxed">
              Surat Perjanjian Kerja Sama (PKS) diterbitkan otomatis setelah status pembayaran lunas dan dapat dicetak sebagai PDF dari detail transaksi.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#fafcfd] border border-[#e9eff3] space-y-1.5">
            <h3 className="font-bold text-sm text-[#16222b]">Serah Terima Lapangan</h3>
            <p className="text-[#5a6b78] leading-relaxed">
              Petugas lapangan akan mencatat berita acara serah terima kunci dan pemeriksaan kondisi fisik aset saat periode sewa dimulai dan berakhir.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function RenterDashboardPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f9]">
      <Navbar />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
        <Suspense
          fallback={
            <div className="p-12 text-center text-xs text-[#5a6b78] bg-white rounded-2xl border border-[#d9e1e7]">
              Memuat data dashboard penyewa...
            </div>
          }
        >
          <RenterDashboardContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
