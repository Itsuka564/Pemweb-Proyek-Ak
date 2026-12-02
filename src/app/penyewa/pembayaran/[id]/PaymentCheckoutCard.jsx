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
        <div className="p-3.5 bg-[#fadcdc] border border-[#f5b8b8] text-[#9c2222] rounded-xl text-xs font-semibold flex items-start gap-2.5">
          <svg className="w-4 h-4 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Invoice Summary */}
      <div className="p-5 bg-[#fafcfd] border border-[#d9e1e7] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[#5a6b78] block">
            Total Tagihan Sewa Aset
          </span>
          <span className="text-3xl font-black text-[#0a4a56] tabular-nums block mt-1">
            {formatRupiah(totalCost)}
          </span>
          <span className="text-xs text-[#5a6b78] mt-1 block">
            Kode Transaksi: <strong className="font-mono text-[#16222b]">{transactionCode}</strong>
          </span>
        </div>

        {paymentDueAt && (
          <div className="sm:text-right bg-[#fff0cc] sm:bg-transparent p-3 sm:p-0 rounded-lg border sm:border-0 border-[#fde199]">
            <span className="text-xs font-bold text-[#7a5200] sm:text-[#5a6b78] block">
              Batas Waktu Pembayaran
            </span>
            <span className="text-xs font-bold text-[#7a5200] sm:text-[#16222b] tabular-nums block mt-0.5">
              {new Date(paymentDueAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              WIB
            </span>
          </div>
        )}
      </div>

      {/* Payment Execution */}
      {!paymentData ? (
        <div className="space-y-3">
          <p className="text-xs text-[#5a6b78] leading-relaxed">
            Buat Invoice pembayaran Xendit resmi untuk menyelesaikan transaksi menggunakan QRIS, Virtual Account (BCA/Mandiri/BNI/BRI), e-Wallet, atau Kartu Kredit.
          </p>
          <Button
            type="button"
            variant="accent"
            size="lg"
            className="w-full py-3.5 font-extrabold text-sm"
            onClick={handleInitiatePayment}
            loading={isPending}
            disabled={isPending}
          >
            {isPending ? "Menyiapkan tagihan..." : "Lanjutkan ke Pembayaran"}
          </Button>
        </div>
      ) : (
        <div className="space-y-4 p-5 bg-white border border-[#0e6b7a]/35 rounded-xl">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0a4a56]">Tagihan Pembayaran Aktif</span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#fff0cc] text-[#7a5200] border border-[#fde199]">
              Menunggu Pembayaran
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-[#5a6b78]">
            <p>
              Nomor Referensi:{" "}
              <strong className="font-mono text-[#16222b]">{paymentData.orderId}</strong>
            </p>
          </div>

          {(paymentData.redirectUrl || paymentData.paymentUrl) && (
            <a
              href={paymentData.redirectUrl || paymentData.paymentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full"
            >
              <Button variant="accent" size="md" className="w-full py-3 font-bold">
                Buka Halaman Pembayaran Xendit
              </Button>
            </a>
          )}

          <div className="p-3.5 bg-[#fafcfd] border border-[#e9eff3] rounded-lg text-[11px] text-[#5a6b78] space-y-1 leading-relaxed">
            <p className="font-bold text-[#16222b]">Informasi Konfirmasi Pembayaran</p>
            <p>
              Setelah pembayaran berhasil diselesaikan pada halaman Xendit, status transaksi Anda akan diperbarui menjadi <strong>Lunas</strong> dan <strong>Surat Perjanjian Kerja Sama (PKS)</strong> siap diunduh.
            </p>
          </div>
        </div>
      )}

      {/* Demonstration Panel for Localhost Testing */}
      <div className="p-4 rounded-xl border border-dashed border-[#0e6b7a]/50 bg-[#eef7f8] space-y-3">
        <div>
          <h4 className="text-xs font-bold text-[#0a4a56]">
            Mode Simulasi Pengujian (Lingkungan Lokal)
          </h4>
          <p className="text-[11px] text-[#5a6b78] mt-0.5 leading-relaxed">
            Gunakan tombol ini untuk menyimulasikan pelunasan pembayaran saat menguji aplikasi di komputer lokal.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full bg-white hover:bg-slate-50 border-[#0a4a56] text-[#0a4a56] font-bold text-xs py-2.5"
          onClick={handleSimulatePayment}
          loading={isPending}
          disabled={isPending}
        >
          Simulasikan Pelunasan Pembayaran
        </Button>
      </div>
    </div>
  );
}
