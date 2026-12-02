import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

// Baca konfigurasi environment dari .env.local
const envPath = path.resolve(process.cwd(), ".env.local");
const env = {};
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx > -1) {
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, "");
      env[key] = val;
    }
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  env.SUPABASE_SERVICE_ROLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const callbackToken = process.env.XENDIT_CALLBACK_TOKEN || env.XENDIT_CALLBACK_TOKEN;
const webhookUrl = process.env.WEBHOOK_URL || "http://localhost:3000/api/webhooks/xendit";

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Environment Supabase tidak ditemukan di .env.local");
  process.exit(1);
}

if (!callbackToken || callbackToken.includes("your-xendit")) {
  console.error("❌ XENDIT_CALLBACK_TOKEN belum diisi di .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log("=======================================================");
  console.log("🛠️  SIMULATOR WEBHOOK XENDIT UNTUK DEMONSTRASI DOSEN");
  console.log("=======================================================");

  const targetArg = process.argv[2]; // Bisa External ID atau Kode Transaksi (misal SWA-2026-9522)

  let paymentRecord = null;

  if (targetArg) {
    console.log(`🔍 Mencari data pembayaran / transaksi untuk: ${targetArg}...`);
    const { data } = await supabase
      .from("payments")
      .select("id, rental_id, midtrans_order_id, midtrans_transaction_id, amount, status")
      .eq("midtrans_order_id", targetArg)
      .maybeSingle();

    if (!data) {
      const { data: tx } = await supabase
        .from("rental_transactions")
        .select("id, transaction_code, renter_id, total_cost, status")
        .eq("transaction_code", targetArg)
        .maybeSingle();

      if (tx) {
        const { data: pByRental } = await supabase
          .from("payments")
          .select("id, rental_id, midtrans_order_id, midtrans_transaction_id, amount, status")
          .eq("rental_id", tx.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (pByRental) {
          paymentRecord = pByRental;
        } else {
          const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
          const orderId = `PAY-${tx.transaction_code}-${randomSuffix}`;
          const now = new Date().toISOString();

          const { data: newP } = await supabase
            .from("payments")
            .insert({
              rental_id: tx.id,
              payer_id: tx.renter_id,
              amount: tx.total_cost,
              payment_provider: "xendit",
              midtrans_order_id: orderId,
              status: "menunggu_konfirmasi",
              created_at: now,
              updated_at: now,
            })
            .select("id, rental_id, midtrans_order_id, midtrans_transaction_id, amount, status")
            .single();

          paymentRecord = newP;
        }
      }
    } else {
      paymentRecord = data;
    }
  }

  if (!paymentRecord) {
    console.log("🔍 Mencari tagihan pembayaran terbaru di database...");
    const { data: latestPending } = await supabase
      .from("payments")
      .select("id, rental_id, midtrans_order_id, midtrans_transaction_id, amount, status")
      .eq("status", "menunggu_konfirmasi")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!latestPending) {
      const { data: tx } = await supabase
        .from("rental_transactions")
        .select("id, transaction_code, renter_id, total_cost, status")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (tx) {
        const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
        const orderId = `PAY-${tx.transaction_code}-${randomSuffix}`;
        const now = new Date().toISOString();

        const { data: newP } = await supabase
          .from("payments")
          .insert({
            rental_id: tx.id,
            payer_id: tx.renter_id,
            amount: tx.total_cost,
            payment_provider: "xendit",
            midtrans_order_id: orderId,
            status: "menunggu_konfirmasi",
            created_at: now,
            updated_at: now,
          })
          .select("id, rental_id, midtrans_order_id, midtrans_transaction_id, amount, status")
          .single();

        paymentRecord = newP;
      }
    } else {
      paymentRecord = latestPending;
    }
  }

  if (!paymentRecord || !paymentRecord.midtrans_order_id) {
    console.error("❌ Tidak ada transaksi atau pembayaran yang ditemukan di database.");
    process.exit(1);
  }

  const externalId = paymentRecord.midtrans_order_id;
  const amount = Math.round(Number(paymentRecord.amount));

  const payload = {
    id: paymentRecord.midtrans_transaction_id || `xnd_sim_${Date.now()}`,
    external_id: externalId,
    status: "PAID",
    amount,
    paid_amount: amount,
    payment_method: "BANK_TRANSFER",
    payment_channel: "BCA",
    paid_at: new Date().toISOString(),
  };

  console.log(`\n📋 Detail Payload Simulasi Xendit:`);
  console.log(`- External ID: ${externalId}`);
  console.log(`- Nominal: Rp ${amount.toLocaleString("id-ID")}`);
  console.log(`- Status: PAID (Lunas)`);
  console.log(`- x-callback-token: ${callbackToken.substring(0, 12)}...`);
  console.log(`\n🚀 Mengirim Webhook ke: ${webhookUrl}`);

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-callback-token": callbackToken,
      },
      body: JSON.stringify(payload),
    });

    const resData = await res.json();
    console.log(`\n✅ Respon Webhook: [HTTP ${res.status}]`, resData);

    if (res.ok) {
      console.log("\n🎉 PEMBAYARAN XENDIT BERHASIL DIVERIFIKASI SECARA RESMI!");
      console.log("1. Status pembayaran telah diperbarui menjadi 'dikonfirmasi'");
      console.log("2. Transaksi sewa telah lunas");
      console.log("3. Dokumen Perjanjian Kerja Sama (PKS) otomatis terbit di database.");
      console.log("\n👉 Silakan refresh halaman transaksi di browser Anda untuk melihat PKS.");
    } else {
      console.error("\n❌ Webhook mengembalikan error:", resData);
    }
  } catch (err) {
    console.error("\n❌ Gagal menghubungi server webhook lokal:", err.message);
    console.log("💡 Pastikan server Next.js sedang berjalan di http://localhost:3000 (npm run dev)");
  }
}

main();
