import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function isLiveSupabase() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-id")
  );
}

async function getSupabaseForReports() {
  try {
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && isLiveSupabase()) {
      return createAdminClient();
    }
  } catch {
    // fallback to server client
  }
  return await createClient();
}

/**
 * Mengambil laporan ringkasan keuangan, rekap per unit aset, dan rincian transaksi sewa untuk Admin.
 */
export async function getAdminFinancialReport({
  startDate = "",
  endDate = "",
  status = "semua",
} = {}) {
  const supabase = await getSupabaseForReports();

  let query = supabase
    .from("rental_transactions")
    .select(`
      id,
      transaction_code,
      status,
      start_date,
      end_date,
      rental_days,
      total_cost,
      submitted_at,
      renter:profiles!rental_transactions_renter_id_fkey(id, full_name, phone),
      items:rental_transaction_items(
        id,
        quantity,
        rate_amount_snapshot,
        line_total,
        asset:assets(
          id,
          asset_code,
          name,
          category:asset_categories(name)
        )
      ),
      payments(
        id,
        amount,
        status,
        payment_provider,
        payment_type,
        paid_at,
        created_at
      ),
      contract:rental_contracts(
        id,
        contract_number,
        status
      )
    `)
    .order("submitted_at", { ascending: false });

  if (startDate) {
    query = query.gte("start_date", startDate);
  }
  if (endDate) {
    query = query.lte("end_date", endDate);
  }
  if (status && status !== "semua") {
    query = query.eq("status", status);
  }

  const { data: rawTransactions, error } = await query;

  if (error) {
    console.error("Gagal mengambil laporan admin:", error.message);
    throw new Error(`Gagal memuat data laporan: ${error.message}`);
  }

  const transactions = rawTransactions || [];
  const assetMap = new Map();

  let totalRevenueConfirmed = 0;
  let totalBookedValue = 0;
  let totalUnitsRented = 0;
  let paidTransactionsCount = 0;

  const ACTIVE_OR_DONE_STATUSES = ["disetujui", "sedang_disewa", "dikembalikan"];

  const formattedTransactions = transactions.map((tx) => {
    const paymentsList = Array.isArray(tx.payments) ? tx.payments : [];
    const confirmedPayment = paymentsList.find((p) => p.status === "dikonfirmasi");
    const latestPayment =
      confirmedPayment ||
      [...paymentsList].sort(
        (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
      )[0] ||
      null;

    const paidAmount = confirmedPayment ? Number(confirmedPayment.amount || 0) : 0;
    const totalCost = Number(tx.total_cost || 0);
    const isCountable = ACTIVE_OR_DONE_STATUSES.includes(tx.status);

    if (confirmedPayment) {
      totalRevenueConfirmed += paidAmount;
      paidTransactionsCount += 1;
    }

    if (isCountable) {
      totalBookedValue += totalCost;
    }

    const items = Array.isArray(tx.items) ? tx.items : [];
    const unitNames = [];

    for (const item of items) {
      const qty = Number(item.quantity || 1);
      const lineTotal = Number(item.line_total || 0);
      const assetId = item.asset?.id || item.id;
      const assetCode = item.asset?.asset_code || "-";
      const assetName = item.asset?.name || "Aset Tidak Diketahui";
      const categoryName = item.asset?.category?.name || "Umum";

      unitNames.push(qty > 1 ? `${assetName} (${qty}x)` : assetName);

      if (isCountable) {
        totalUnitsRented += qty;
      }

      if (!assetMap.has(assetId)) {
        assetMap.set(assetId, {
          assetId,
          assetCode,
          assetName,
          categoryName,
          rentalCount: 0,
          totalDays: 0,
          confirmedRevenue: 0,
          totalBookedValue: 0,
        });
      }

      const agg = assetMap.get(assetId);
      if (isCountable || confirmedPayment) {
        agg.rentalCount += 1;
        agg.totalDays += Number(tx.rental_days || 0);
      }
      if (isCountable) {
        agg.totalBookedValue += lineTotal;
      }
      if (confirmedPayment) {
        // Proporsi kontribusi item terhadap total tagihan jika multi-aset
        const ratio = totalCost > 0 ? lineTotal / totalCost : 0;
        agg.confirmedRevenue += Math.round(paidAmount * ratio);
      }
    }

    const contractObj = Array.isArray(tx.contract) ? tx.contract[0] : tx.contract;

    return {
      id: tx.id,
      code: tx.transaction_code || "-",
      submittedAt: tx.submitted_at,
      startDate: tx.start_date,
      endDate: tx.end_date,
      rentalDays: Number(tx.rental_days || 0),
      status: tx.status,
      renterName: tx.renter?.full_name || "Penyewa",
      renterPhone: tx.renter?.phone || "-",
      unitNames: unitNames.length > 0 ? unitNames.join(", ") : "-",
      totalCost,
      paidAmount,
      paymentStatus: latestPayment?.status || "belum_bayar",
      paymentProvider: latestPayment?.payment_provider || "-",
      paymentType: latestPayment?.payment_type || "-",
      paidAt: confirmedPayment?.paid_at || null,
      contractNumber: contractObj?.contract_number || "-",
    };
  });

  const assetSummary = Array.from(assetMap.values()).sort(
    (a, b) => b.confirmedRevenue - a.confirmedRevenue || b.totalBookedValue - a.totalBookedValue
  );

  return {
    summary: {
      totalRevenueConfirmed,
      totalBookedValue,
      totalTransactions: formattedTransactions.length,
      paidTransactionsCount,
      totalUnitsRented,
    },
    assetSummary,
    transactions: formattedTransactions,
  };
}
