import crypto from "node:crypto";

const XENDIT_INVOICES_URL = "https://api.xendit.co/v2/invoices";

export function getXenditConfig() {
  const secretKey = process.env.XENDIT_SECRET_KEY || "";
  const callbackToken = process.env.XENDIT_CALLBACK_TOKEN || "";

  const isConfigured = Boolean(
    secretKey &&
    !secretKey.includes("your-xendit") &&
    !secretKey.includes("placeholder")
  );

  const isCallbackConfigured = Boolean(
    callbackToken &&
    !callbackToken.includes("your-xendit") &&
    !callbackToken.includes("placeholder")
  );

  return {
    secretKey,
    callbackToken,
    isConfigured,
    isCallbackConfigured,
    invoicesUrl: XENDIT_INVOICES_URL,
  };
}

/**
 * Membuat Invoice pembayaran resmi ke Xendit Invoices API v2.
 * Mendukung QRIS, Virtual Account Bank, e-Wallet, Kartu Kredit, dan gerai ritel.
 */
export async function createXenditInvoice({
  externalId,
  amount,
  payerEmail,
  description,
  customer = {},
  items = [],
  successRedirectUrl,
  failureRedirectUrl,
  invoiceDuration = 86400,
}) {
  const config = getXenditConfig();

  if (!config.isConfigured) {
    throw new Error(
      "XENDIT_SECRET_KEY belum dikonfigurasi di server. Pastikan API Key Xendit telah diisi di .env.local."
    );
  }

  if (!externalId) {
    throw new Error("external_id wajib disertakan untuk membuat invoice Xendit.");
  }

  const roundedAmount = Math.round(Number(amount));
  if (roundedAmount <= 0) {
    throw new Error("Nominal pembayaran (amount) harus lebih dari 0.");
  }

  const formattedItems = items.map((item) => ({
    name: String(item.name || "Sewa Aset").substring(0, 250),
    quantity: Number(item.quantity || 1),
    price: Math.round(Number(item.price || 0)),
  }));

  const authHeader = Buffer.from(`${config.secretKey}:`).toString("base64");

  const payload = {
    external_id: externalId,
    amount: roundedAmount,
    payer_email: payerEmail || "penyewa@example.com",
    description: description || `Pembayaran Sewa Aset (${externalId})`,
    invoice_duration: invoiceDuration,
    currency: "IDR",
    customer: {
      given_names: customer.fullName || "Penyewa Aset",
      email: payerEmail || "penyewa@example.com",
      ...(customer.phone ? { mobile_number: String(customer.phone) } : {}),
    },
    ...(formattedItems.length > 0 ? { items: formattedItems } : {}),
    ...(successRedirectUrl ? { success_redirect_url: successRedirectUrl } : {}),
    ...(failureRedirectUrl ? { failure_redirect_url: failureRedirectUrl } : {}),
  };

  const response = await fetch(config.invoicesUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      `Xendit Invoice API Error [${response.status}]: ${data.message || JSON.stringify(data)}`
    );
  }

  return {
    id: data.id,
    external_id: data.external_id,
    invoice_url: data.invoice_url,
    status: data.status,
    expiry_date: data.expiry_date,
  };
}

/**
 * Verifikasi header x-callback-token dari Webhook Xendit secara timing-safe.
 * Mengembalikan false jika token tidak tersedia, placeholder, atau tidak cocok.
 */
export function verifyXenditCallbackToken({ receivedToken, expectedToken }) {
  if (!receivedToken || typeof receivedToken !== "string") {
    return false;
  }

  const tokenToUse = expectedToken || process.env.XENDIT_CALLBACK_TOKEN || "";
  if (
    !tokenToUse ||
    tokenToUse.includes("your-xendit") ||
    tokenToUse.includes("placeholder")
  ) {
    return false;
  }

  const a = Buffer.from(receivedToken, "utf8");
  const b = Buffer.from(tokenToUse, "utf8");

  if (a.length !== b.length) {
    return false;
  }

  return crypto.timingSafeEqual(a, b);
}
