"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { initiatePaymentAction, simulatePaymentSuccessAction } from "./actions";

export default function PaymentCheckoutCard({
  transactionId,
  transactionCode,
  totalCost,
  existingPayment,
  paymentDueAt,
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");
  const [paymentData, setPaymentData] = useState(
    existingPayment && existingPayment.provider === "xendit"
      ? {
          ...existingPayment,
          redirectUrl: existingPayment.redirectUrl || existingPayment.paymentUrl,
        }
      : null
  );

  const formatRupiah = (val) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const handleInitiatePayment = () => {
    setErrorMsg("");
    startTransition(async () => {
      const res = await initiatePaymentAction(transactionId);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setPaymentData(res);
        if (res.redirectUrl) {
          window.open(res.redirectUrl, "_blank");
        }
      }
    });
  };

  const handleSimulatePayment = () => {
    setErrorMsg("");
    startTransition(async () => {
      const res = await simulatePaymentSuccessAction(transactionId, paymentData?.orderId);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        router.push(`/penyewa/transaksi/${transactionId}`);
      }
    });
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs font-semibold">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Rincian Tagihan */}
      <div className="p-5 bg-slate-50 border border-[#d9e1e7] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#5a6b78] uppercase block">
            Total Tagihan Sewa Aset
          </span>
          <span className="text-3xl font-black text-[#0a4a56] block mt-0.5">
            {formatRupiah(totalCost)}
          </span>
          <span className="text-xs text-[#5a6b78] mt-1 block">
            Kode Transaksi: <strong className="font-mono text-[#16222b]">{transactionCode}</strong>
          </span>
        </div>

        {paymentDueAt && (
          <div className="sm:text-right bg-amber-50 sm:bg-transparent p-3 sm:p-0 rounded-lg border sm:border-0 border-amber-200">
            <span className="text-[11px] font-bold text-amber-800 sm:text-[#5a6b78] uppercase block">
              Batas Waktu Pembayaran
            </span>
            <span className="text-xs font-bold text-amber-900 sm:text-[#16222b] block mt-0.5">
              {new Date(paymentDueAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })} WIB
            </span>
          </div>
        )}
      </div>

      {/* Tombol Eksekusi Pembayaran */}
      {!paymentData ? (
        <div className="space-y-3">
          <p className="text-xs text-[#5a6b78]">
            Klik tombol di bawah ini untuk membuat Invoice pembayaran Xendit resmi (mendukung QRIS, Virtual Account BCA/Mandiri/BNI/BRI, e-Wallet, atau Kartu Kredit).
          </p>
          <Button
            type="button"
            variant="accent"
            size="lg"
            className="w-full font-black text-sm"
            onClick={handleInitiatePayment}
            loading={isPending}
            disabled={isPending}
          >
            {isPending ? "Menghubungkan ke Xendit..." : "Bayar Sekarang via Xendit Gateway →"}
          </Button>
        </div>
      ) : (
        <div className="space-y-4 p-5 bg-white border border-[#0e6b7a]/30 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0a4a56]">Invoice Pembayaran Aktif</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-800">
              Menunggu Pembayaran
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-[#5a6b78]">
            <p>
              External ID: <strong className="font-mono text-[#16222b]">{paymentData.orderId}</strong>
            </p>
            {(paymentData.redirectUrl || paymentData.paymentUrl) && (
              <p>
                Link Gateway:{" "}
                <a
                  href={paymentData.redirectUrl || paymentData.paymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0e6b7a] font-bold hover:underline"
                >
                  Buka Halaman Invoice Xendit ↗
                </a>
              </p>
            )}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            {(paymentData.redirectUrl || paymentData.paymentUrl) && (
              <a
                href={paymentData.redirectUrl || paymentData.paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button variant="accent" size="md" className="w-full font-bold">
                  Buka Halaman Pembayaran Xendit ↗
                </Button>
              </a>
            )}
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-[#5a6b78] space-y-1">
            <p className="font-semibold text-[#16222b]">ℹ️ Catatan Verifikasi:</p>
            <p>
              Setelah Anda menyelesaikan pembayaran pada halaman Invoice Xendit, sistem akan secara otomatis memverifikasi callback token dan memperbarui status transaksi menjadi <strong>Lunas</strong> serta menerbitkan dokumen <strong>Perjanjian Kerja Sama (PKS)</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Panel Khusus Demonstrasi Dosen / Sidang */}
      <div className="p-4 rounded-xl border border-dashed border-[#0e6b7a]/50 bg-[#e7f3f5] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">🛠️</span>
            <div>
              <h4 className="text-xs font-bold text-[#0a4a56]">
                Mode Demonstrasi Pengujian (Khusus Sidang / Evaluasi Dosen)
              </h4>
              <p className="text-[11px] text-[#5a6b78]">
                Digunakan jika webhook cloud Xendit tidak dapat menjangkau localhost tanpa tunnel publik.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full bg-white hover:bg-slate-50 border-[#0a4a56] text-[#0a4a56] font-bold text-xs"
            onClick={handleSimulatePayment}
            loading={isPending}
            disabled={isPending}
          >
            ⚡ Simulasikan Pelunasan Webhook Xendit (Valid Callback Token) →
          </Button>
          <span className="text-[10px] text-[#5a6b78] block text-center mt-1.5">
            Memicu webhook PAID resmi dengan x-callback-token valid, mengubah status lunas, dan menerbitkan kontrak sewa PKS secara instan.
          </span>
        </div>
      </div>
    </div>
  );
}
