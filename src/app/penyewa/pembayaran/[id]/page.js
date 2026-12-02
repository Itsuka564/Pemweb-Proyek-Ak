import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import PaymentCheckoutCard from "./PaymentCheckoutCard";
import { getTransactionById } from "@/lib/db/transactions";
import { getPaymentAndContractByRentalId } from "@/lib/db/payments";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Pembayaran Sewa Aset (Xendit) — Kelompok 10",
  description: "Gerbang pembayaran sewa aset resmi dengan Xendit Payment Gateway.",
};

async function PaymentContent({ paramsPromise }) {
  await connection();
  const { id } = await paramsPromise;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/masuk?redirect=/penyewa/pembayaran/${id}`);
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

  // Jika transaksi sudah lunas, alihkan kembali ke halaman detail
  if (
    paymentInfo.payment?.status === "dikonfirmasi" ||
    tx.status === "sedang_disewa" ||
    tx.status === "dikembalikan" ||
    tx.status === "dibayar" ||
    tx.status === "selesai"
  ) {
    redirect(`/penyewa/transaksi/${tx.id}`);
  }

  return (
    <Card
      title="Selesaikan Pembayaran Penyewaan Aset"
      subtitle={`Transaksi: ${tx.code} • Periode sewa ${tx.startDate} s/d ${tx.endDate} (${tx.rentalDays} hari)`}
    >
      <PaymentCheckoutCard
        transactionId={tx.id}
        transactionCode={tx.code}
        totalCost={tx.totalCost}
        existingPayment={paymentInfo.payment}
        paymentDueAt={tx.paymentDueAt}
      />
    </Card>
  );
}

export default function PaymentPage({ params }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f9]">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <Link
            href="/penyewa/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0e6b7a] hover:text-[#0a4a56] mb-2"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span>Kembali ke Dashboard Penyewa</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0a4a56] tracking-tight">
            Pembayaran Sewa Aset
          </h1>
          <p className="text-xs sm:text-sm text-[#5a6b78] mt-1">
            Selesaikan pembayaran Anda secara aman melalui saluran pembayaran resmi Xendit.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="p-12 text-center text-xs text-[#5a6b78] bg-white rounded-xl border border-[#d9e1e7]">
              Memuat sesi pembayaran...
            </div>
          }
        >
          <PaymentContent paramsPromise={params} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
