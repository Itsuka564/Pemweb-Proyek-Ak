"use client";

import { useActionState, useState } from "react";
import Button from "@/components/ui/Button";
import { Textarea } from "@/components/ui/FormFields";
import { reviewVerificationAction } from "../actions";

export default function ReviewActionForm({ verificationId, currentStatus }) {
  const [state, formAction, isPending] = useActionState(reviewVerificationAction, null);
  const [decision, setDecision] = useState("disetujui");
  const [reason, setReason] = useState("");

  const isRejectOrResubmit = decision === "ditolak" || decision === "perlu_dikirim_ulang";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="verificationId" value={verificationId} />
      <input type="hidden" name="decision" value={decision} />

      {state?.error && (
        <div className="p-3.5 bg-[#fadcdc] border border-[#f5b8b8] text-[#9c2222] rounded-lg text-xs font-semibold flex items-start gap-2">
          <svg className="w-4 h-4 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          <span>{state.error}</span>
        </div>
      )}

      {state?.success && (
        <div className="p-3.5 bg-[#dff3e8] border border-[#b8e4cd] text-[#17633c] rounded-lg text-xs font-semibold flex items-start gap-2">
          <svg className="w-4 h-4 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{state.message}</span>
        </div>
      )}

      <div className="space-y-2">
        <label className="block text-xs font-bold text-[#16222b]">
          Keputusan Peninjauan
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setDecision("disetujui")}
            className={`px-3 py-2.5 rounded-lg text-xs font-bold border text-center transition-colors cursor-pointer ${
              decision === "disetujui"
                ? "bg-[#17633c] text-white border-[#17633c]"
                : "bg-white text-[#16222b] border-[#d9e1e7] hover:bg-slate-50"
            }`}
          >
            Setujui Dokumen
          </button>

          <button
            type="button"
            onClick={() => setDecision("ditolak")}
            className={`px-3 py-2.5 rounded-lg text-xs font-bold border text-center transition-colors cursor-pointer ${
              decision === "ditolak"
                ? "bg-[#9c2222] text-white border-[#9c2222]"
                : "bg-white text-[#16222b] border-[#d9e1e7] hover:bg-slate-50"
            }`}
          >
            Tolak Pengajuan
          </button>

          <button
            type="button"
            onClick={() => setDecision("perlu_dikirim_ulang")}
            className={`px-3 py-2.5 rounded-lg text-xs font-bold border text-center transition-colors cursor-pointer ${
              decision === "perlu_dikirim_ulang"
                ? "bg-[#f2a33a] text-[#16222b] border-[#f2a33a]"
                : "bg-white text-[#16222b] border-[#d9e1e7] hover:bg-slate-50"
            }`}
          >
            Minta Kirim Ulang
          </button>
        </div>
      </div>

      {isRejectOrResubmit && (
        <div className="space-y-1.5 pt-1">
          <Textarea
            label="Alasan Penolakan / Catatan Perbaikan Dokumen (Wajib)"
            name="rejectionReason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Contoh: Foto KTP terpotong pada bagian NIK atau gambar buram. Mohon unggah ulang dengan pencahayaan terang."
            required
          />
          <p className="text-[11px] text-[#5a6b78]">
            Catatan ini akan dikirimkan kepada penyewa agar dapat memperbaiki berkas.
          </p>
        </div>
      )}

      <div className="pt-2 flex justify-end">
        <Button
          type="submit"
          variant={decision === "disetujui" ? "primary" : decision === "ditolak" ? "danger" : "accent"}
          size="md"
          loading={isPending}
          disabled={isPending || (isRejectOrResubmit && reason.trim().length < 5)}
        >
          {isPending
            ? "Menyimpan Keputusan..."
            : decision === "disetujui"
            ? "Konfirmasi Persetujuan Berkas"
            : decision === "ditolak"
            ? "Konfirmasi Penolakan Berkas"
            : "Kirim Permintaan Revisi"}
        </Button>
      </div>
    </form>
  );
}
