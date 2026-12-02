"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createPaymentForTransaction, processXenditWebhook } from "@/lib/db/payments";
import { getXenditConfig } from "@/lib/xendit/client";

/**
 * Memulai sesi pembayaran resmi melalui Xendit Invoices API.
 * Mewajibkan login dan hanya pemilik transaksi atau admin yang berhak membuat invoice.
 */
export async function initiatePaymentAction(transactionId) {
  if (!transactionId) {
    return { error: "ID Transaksi tidak valid." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Silakan masuk (login) terlebih dahulu untuk memproses pembayaran." };
  }

  try {
    const payment = await createPaymentForTransaction(transactionId, user.id, user.email);

    revalidatePath(`/penyewa/transaksi/${transactionId}`);
    revalidatePath(`/penyewa/pembayaran/${transactionId}`);

    return {
      success: true,
      orderId: payment.orderId,
      token: payment.token,
      redirectUrl: payment.redirectUrl,
      amount: payment.amount,
    };
  } catch (err) {
    return { error: err.message || "Gagal memulai sesi pembayaran Xendit." };
  }
}

/**
 * Simulasi resmi penyelesaian pembayaran Xendit untuk demonstrasi sidang/dosen.
 * Menggunakan XENDIT_CALLBACK_TOKEN dan memproses webhook PAID secara instan.
 */
export async function simulatePaymentSuccessAction(transactionId, existingOrderId = null) {
  if (!transactionId) {
    return { error: "ID Transaksi tidak valid." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Silakan masuk (login) terlebih dahulu." };
  }

  try {
    let orderId = existingOrderId;
    let amount = null;
    let invoiceId = null;

    if (!orderId) {
      const payment = await createPaymentForTransaction(transactionId, user.id, user.email);
      orderId = payment.orderId;
      amount = payment.amount;
      invoiceId = payment.token;
    } else {
      const { data: p } = await supabase
        .from("payments")
        .select("amount, midtrans_transaction_id")
        .eq("midtrans_order_id", orderId)
        .maybeSingle();
      amount = p?.amount;
      invoiceId = p?.midtrans_transaction_id;
    }

    if (!amount) {
      const { data: tx } = await supabase
        .from("rental_transactions")
        .select("total_cost")
        .eq("id", transactionId)
        .single();
      amount = tx?.total_cost || 0;
    }

    const config = getXenditConfig();
    if (!config.isCallbackConfigured) {
      return {
        error:
          "XENDIT_CALLBACK_TOKEN belum dikonfigurasi di .env.local untuk memverifikasi webhook.",
      };
    }

    const payload = {
      id: invoiceId || `xnd_sim_${Date.now()}`,
      external_id: orderId,
      status: "PAID",
      amount: Math.round(Number(amount)),
      paid_amount: Math.round(Number(amount)),
      payment_method: "BANK_TRANSFER",
      payment_channel: "BCA",
      paid_at: new Date().toISOString(),
    };

    await processXenditWebhook(payload, config.callbackToken);

    revalidatePath(`/penyewa/transaksi/${transactionId}`);
    revalidatePath(`/penyewa/pembayaran/${transactionId}`);

    return { success: true };
  } catch (err) {
    return { error: err.message || "Gagal menjalankan simulasi pembayaran Xendit." };
  }
}
