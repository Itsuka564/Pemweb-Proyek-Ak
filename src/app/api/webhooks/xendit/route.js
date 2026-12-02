import { NextResponse } from "next/server";
import { processXenditWebhook } from "@/lib/db/payments";

/**
 * Route Handler Webhook Xendit HTTP POST
 * Menerima notifikasi status invoice (PAID / SETTLED / EXPIRED) dari server Xendit.
 * Wajib melalui verifikasi header x-callback-token dan idempotensi.
 */
export async function POST(request) {
  try {
    const callbackToken = request.headers.get("x-callback-token") || "";

    let payload;
    try {
      payload = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Format payload notifikasi tidak valid (bukan JSON yang sah)." },
        { status: 400 }
      );
    }

    if (!payload || typeof payload !== "object" || !payload.external_id) {
      return NextResponse.json(
        { error: "Payload webhook tidak valid atau parameter 'external_id' tidak ditemukan." },
        { status: 400 }
      );
    }

    const result = await processXenditWebhook(payload, callbackToken);

    return NextResponse.json({
      status: "ok",
      received: true,
      external_id: result.orderId,
      invoice_status: result.transactionStatus,
      already_processed: Boolean(result.alreadyProcessed),
      ignored: Boolean(result.ignored),
    });
  } catch (err) {
    console.error("Error Xendit Webhook Handler:", err.message);

    const isAuthError =
      err.status === 401 ||
      err.message.includes("callback") ||
      err.message.includes("CALLBACK_TOKEN");

    const statusCode = isAuthError ? 401 : err.status || 500;

    return NextResponse.json(
      {
        error: err.message || "Gagal memproses notifikasi webhook Xendit.",
      },
      { status: statusCode }
    );
  }
}
