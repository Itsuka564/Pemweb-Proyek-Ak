import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ContractViewModal from "./ContractViewModal";
import { getTransactionById } from "@/lib/db/transactions";
import { getPaymentAndContractByRentalId } from "@/lib/db/payments";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }) {
  const { id } = await params;
  return {
    title: `Transaksi ${id} — SewaAset`,
    description: "Detail transaksi penyewaan aset.",
  };
}

async function TransactionDetailContent({ paramsPromise, searchParamsPromise }) {
  await connection();
  const { id } = await paramsPromise;
  const searchParams = await searchParamsPromise;
  const isSubmitted = searchParams?.status === "submitted";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/masuk?redirect=/penyewa/transaksi/${id}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const isAdmin = profile?.role === "admin";

  const [tx, paymentInfo] = await Promise.all([
    getTransactionById(id, isAdmin ? null : user.id),
    getPaymentAndContractByRentalId(id),
  ]);

  if (!tx || (!isAdmin && tx.renterId !== user.id)) {
    notFound();
  }

  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(number);
  };

  const formatDate = (isoString) => {
    if (!isoString) return "-";
    return new Date(isoString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const { payment, contract } = paymentInfo;
  const isPaid = payment?.status === "dikonfirmasi" || tx.status === "dibayar";

  return (
    <div className="space-y-6">
      {isSubmitted && (
        <div className="p-4 rounded-xl bg-[#dff3e8] border border-[#b8e4cd] text-xs text-[#17633c] flex items-start gap-3">
          <svg className="w-5 h-5 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <div>
            <p className="font-bold text-sm">Pengajuan Sewa Berhasil Dikirim</p>
            <p className="mt-0.5">Permohonan Anda telah tercatat dan sedang menunggu peninjauan serta persetujuan Administrator.</p>
          </div>
        </div>
      )}

      {/* Header Summary Card */}
      <Card className="rounded-2xl border-[#d9e1e7]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
              <span className="text-xs font-bold text-[#5a6b78]">Kode Transaksi:</span>
              <span className="font-mono font-extrabold text-base text-[#0a4a56]">{tx.code}</span>
              <Badge status={tx.status} />
            </div>
            <p className="text-xs text-[#5a6b78] tabular-nums">
              Diajukan pada{" "}
              {new Date(tx.submittedAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              WIB
            </p>
          </div>

          <div className="sm:text-right">
            <span className="text-xs text-[#5a6b78] block">Total Biaya Sewa</span>
            <span className="text-2xl font-black text-[#0a4a56] tabular-nums">
              {formatRupiah(tx.totalCost)}
            </span>
          </div>
        </div>

        {/* Status Bar & Primary Actions */}
        <div className="mt-5 pt-4 border-t border-[#e9eff3] flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-[#5a6b78] flex items-center gap-2">
            {tx.status === "menunggu_persetujuan" && (
              <span>Menunggu verifikasi kelayakan dan persetujuan dari Administrator.</span>
            )}
            {tx.status === "disetujui" && !isPaid && (
              <span>
                Pengajuan disetujui. Selesaikan pembayaran sebelum{" "}
                <strong className="text-[#9c2222] tabular-nums">{formatDate(tx.paymentDueAt)}</strong>.
              </span>
            )}
            {isPaid && tx.status === "disetujui" && (
              <span className="text-[#17633c] font-semibold">
                Pembayaran lunas terverifikasi. Menunggu jadwal serah terima unit dari Petugas.
              </span>
            )}
            {tx.status === "sedang_disewa" && (
              <span className="text-[#1f4f8f] font-semibold">
                Unit aset sedang dalam masa penyewaan aktif Anda.
              </span>
            )}
            {(tx.status === "dikembalikan" || tx.status === "selesai") && (
              <span className="text-[#17633c] font-semibold">
                Periode sewa dan berita acara pengembalian telah selesai.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {tx.status === "disetujui" && !isPaid && (
              <Link href={`/penyewa/pembayaran/${tx.id}`}>
                <Button variant="accent" size="sm" className="px-4 py-2">
                  Bayar Sekarang via Xendit
                </Button>
              </Link>
            )}

            {contract && (
              <ContractViewModal
                contract={contract}
                transaction={tx}
                renter={{ full_name: tx.renterName }}
                transactionCode={tx.code}
                renterName={tx.renterName}
              />
            )}
          </div>
        </div>
      </Card>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Rincian Item Aset yang Disewa" className="rounded-2xl border-[#d9e1e7]">
            <div className="divide-y divide-[#e9eff3] -mx-5 -my-2">
              {tx.items?.map((item) => (
                <div key={item.id} className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono font-semibold text-[#5a6b78] block">
                      {item.assetCode} — {item.category}
                    </span>
                    <h4 className="text-sm font-bold text-[#16222b] mt-0.5">{item.assetName}</h4>
                    <p className="text-xs text-[#5a6b78] mt-1 inline-flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-[#0e6b7a] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <span>{item.location || "Lokasi belum dispesifikasikan"}</span>
                    </p>
                  </div>
                  <div className="sm:text-right tabular-nums shrink-0">
                    <span className="text-sm font-extrabold text-[#0a4a56] block">
                      {formatRupiah(item.lineTotal)}
                    </span>
                    <span className="text-[11px] text-[#5a6b78]">
                      {formatRupiah(item.rateSnapshot)} / hari × {tx.rentalDays} hari
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Informasi Sewa &amp; Keperluan" className="rounded-2xl border-[#d9e1e7]">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <dt className="text-[#5a6b78] font-bold">Periode Sewa</dt>
                <dd className="text-[#16222b] font-semibold mt-1 tabular-nums">
                  {tx.startDate} s/d {tx.endDate} ({tx.rentalDays} hari)
                </dd>
              </div>
              <div>
                <dt className="text-[#5a6b78] font-bold">Tujuan / Keperluan</dt>
                <dd className="text-[#16222b] mt-1">{tx.purpose || "-"}</dd>
              </div>
              {tx.renterNote && (
                <div className="sm:col-span-2">
                  <dt className="text-[#5a6b78] font-bold">Catatan Tambahan Penyewa</dt>
                  <dd className="text-[#16222b] mt-1 bg-[#fafcfd] p-3 rounded-lg border border-[#e9eff3]">
                    {tx.renterNote}
                  </dd>
                </div>
              )}
              {tx.decisionNote && (
                <div className="sm:col-span-2">
                  <dt className="text-[#5a6b78] font-bold">Catatan Keputusan Admin</dt>
                  <dd className="text-[#0a4a56] mt-1 bg-[#eef7f8] p-3 rounded-lg border border-[#d7edf0] font-medium">
                    {tx.decisionNote}
                  </dd>
                </div>
              )}
            </dl>
          </Card>
        </div>

        {/* Sidebar: Payments & Audit Trail */}
        <div className="space-y-6">
          <Card title="Riwayat Pembayaran" className="rounded-2xl border-[#d9e1e7]">
            {tx.payments?.length === 0 ? (
              <p className="text-xs text-[#5a6b78]">Belum ada riwayat transaksi pembayaran.</p>
            ) : (
              <div className="space-y-3">
                {tx.payments?.map((p) => (
                  <div key={p.id} className="p-3.5 bg-[#fafcfd] rounded-xl border border-[#e9eff3] text-xs space-y-1.5">
                    <div className="flex items-center justify-between font-bold tabular-nums">
                      <span className="text-[#16222b]">{formatRupiah(p.amount)}</span>
                      <Badge status={p.status} />
                    </div>
                    <p className="text-[11px] font-mono text-[#5a6b78] break-all">
                      ID: {p.midtrans_order_id}
                    </p>
                    {p.paid_at && (
                      <p className="text-[11px] text-[#17633c] font-semibold tabular-nums">
                        Lunas pada {formatDate(p.paid_at)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card
            title="Riwayat Status Transaksi"
            subtitle="Catatan perubahan status pengajuan dan sewa"
            className="rounded-2xl border-[#d9e1e7]"
          >
            <div className="space-y-4 pt-1">
              {tx.history?.length === 0 ? (
                <p className="text-xs text-[#5a6b78]">Belum ada catatan riwayat status.</p>
              ) : (
                tx.history?.map((h, idx) => (
                  <div key={idx} className="relative pl-5 pb-1 last:pb-0">
                    <span className="absolute left-0 top-1.5 w-2 h-2 rounded-full bg-[#0e6b7a]" />
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge status={h.new_status} />
                      <span className="text-[11px] text-[#5a6b78] tabular-nums">
                        {new Date(h.changed_at).toLocaleString("id-ID")}
                      </span>
                    </div>
                    <p className="text-xs text-[#16222b] mt-1 leading-relaxed">{h.change_note}</p>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function TransactionDetailPage({ params, searchParams }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f9]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5a6b78]">
          <Link href="/penyewa/dashboard" className="inline-flex items-center gap-1.5 font-semibold text-[#5a6b78] hover:text-[#0e6b7a] transition-colors">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span>Kembali ke Dashboard Penyewa</span>
          </Link>
        </nav>

        <Suspense
          fallback={
            <div className="p-12 text-center text-xs text-[#5a6b78] bg-white rounded-2xl border border-[#d9e1e7]">
              Memuat detail transaksi...
            </div>
          }
        >
          <TransactionDetailContent paramsPromise={params} searchParamsPromise={searchParams} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
