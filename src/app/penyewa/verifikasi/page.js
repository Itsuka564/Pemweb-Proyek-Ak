import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Link from "next/link";
import VerificationForm from "./VerificationForm";

export const metadata = {
  title: "Verifikasi & Profil Penyewa — SewaAset",
  description: "Kelola profil akun penyewa dan verifikasi dokumen identitas KTP/NPWP/NIB.",
};

async function VerificationContent({ searchParams }) {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile = null;
  let verification = null;

  if (user) {
    const { data: p } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    profile = p;

    const { data: v } = await supabase
      .from("user_verifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    verification = v;
  }

  const sp = await searchParams;
  const notice = sp?.notice;
  const submitted = sp?.submitted;

  return (
    <div className="space-y-6">
      {submitted === "true" && (
        <div className="p-4 rounded-xl bg-[#dff3e8] border border-[#b8e4cd] text-xs text-[#17633c] flex items-start gap-3">
          <svg className="w-5 h-5 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <div>
            <p className="font-bold text-sm">Berkas Identitas Berhasil Terkirim</p>
            <p className="mt-0.5">Dokumen Anda telah tersimpan dan sedang menunggu peninjauan oleh Administrator.</p>
          </div>
        </div>
      )}

      {notice === "verification_required" && (
        <div className="p-4 rounded-xl bg-[#fff0cc] border border-[#fde199] text-xs text-[#7a5200] flex items-start gap-3">
          <svg className="w-5 h-5 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          <div>
            <p className="font-bold text-sm">Verifikasi Diperlukan Sebelum Mengajukan Sewa</p>
            <p className="mt-0.5">Lengkapi dokumen identitas (KTP/NPWP/NIB) hingga disetujui Admin agar dapat melakukan pengajuan sewa.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Renter Account Profile */}
        <div className="lg:col-span-5 space-y-6">
          <Card title="Profil Akun Penyewa" className="rounded-2xl border-[#d9e1e7]">
            <div className="flex items-center gap-3.5 pb-4 border-b border-[#e9eff3]">
              <div className="w-12 h-12 rounded-xl bg-[#0a4a56] text-white font-extrabold text-base grid place-items-center shrink-0">
                {(profile?.full_name || user?.email || "P")[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#16222b] truncate">
                  {profile?.full_name || "Penyewa Terdaftar"}
                </h3>
                <p className="text-xs text-[#5a6b78] truncate">{user?.email || "-"}</p>
              </div>
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              <div>
                <dt className="text-[#5a6b78] font-semibold">Nomor Telepon</dt>
                <dd className="text-[#16222b] font-bold mt-0.5 tabular-nums">
                  {profile?.phone || "-"}
                </dd>
              </div>
              <div>
                <dt className="text-[#5a6b78] font-semibold">Alamat Terdaftar</dt>
                <dd className="text-[#16222b] font-medium mt-0.5">
                  {profile?.address || "Belum dilengkapi"}
                </dd>
              </div>
              <div>
                <dt className="text-[#5a6b78] font-semibold">Status Verifikasi</dt>
                <dd className="mt-1">
                  {verification ? (
                    <Badge status={verification.status} />
                  ) : (
                    <Badge variant="neutral">Belum Unggah Berkas</Badge>
                  )}
                </dd>
              </div>
            </dl>
          </Card>

          {verification && (
            <Card title="Ringkasan Dokumen" className="rounded-2xl border-[#d9e1e7]">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5a6b78] font-semibold">Jenis &amp; Nomor</span>
                  <span className="font-bold text-[#16222b] font-mono">
                    {verification.document_type?.toUpperCase()} — {verification.document_number || "-"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5a6b78] font-semibold">Tanggal Kirim</span>
                  <span className="text-[#16222b] tabular-nums">
                    {new Date(verification.submitted_at || verification.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>

                {verification.status === "ditolak" && (
                  <div className="p-3 rounded-lg bg-[#fadcdc] border border-[#f5b8b8] text-[#9c2222]">
                    <p className="font-bold">Alasan Penolakan:</p>
                    <p className="mt-0.5">
                      {verification.rejection_reason || "Dokumen tidak memenuhi persyaratan."}
                    </p>
                  </div>
                )}

                {verification.status === "menunggu" && (
                  <div className="p-3 rounded-lg bg-[#fff0cc] border border-[#fde199] text-[#7a5200]">
                    Dokumen sedang dalam antrean peninjauan Administrator.
                  </div>
                )}

                {verification.status === "disetujui" && (
                  <div className="pt-2">
                    <Link href="/katalog" className="block">
                      <Button variant="accent" size="md" className="w-full">
                        Jelajahi Katalog &amp; Ajukan Sewa
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Right: Upload Form */}
        <div className="lg:col-span-7">
          {(!verification || verification.status === "ditolak" || verification.status === "perlu_dikirim_ulang") ? (
            <Card
              title={verification ? "Unggah Ulang Dokumen Identitas" : "Formulir Verifikasi Identitas"}
              subtitle="Pastikan foto atau pindaian KTP / NPWP / NIB terbaca jelas dalam format JPG, PNG, atau PDF."
              className="rounded-2xl border-[#d9e1e7]"
            >
              <VerificationForm />
            </Card>
          ) : (
            <Card
              title="Status Verifikasi Aktif"
              className="rounded-2xl border-[#d9e1e7]"
            >
              <div className="py-6 space-y-4 text-xs text-[#5a6b78] leading-relaxed">
                <p>
                  {verification.status === "disetujui"
                    ? "Akun Anda telah terverifikasi secara resmi. Anda dapat langsung memilih aset di katalog dan mengajukan penyewaan."
                    : "Berkas identitas Anda sedang diperiksa oleh tim Administrator. Anda akan menerima notifikasi begitu status diperbarui."}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/penyewa/dashboard">
                    <Button variant="outline" size="sm">
                      Kembali ke Dashboard
                    </Button>
                  </Link>
                  {verification.status === "disetujui" && (
                    <Link href="/penyewa/ajukan">
                      <Button variant="primary" size="sm">
                        Ajukan Penyewaan Baru
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerificationPage({ searchParams }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f9]">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0a4a56] tracking-tight">
            Verifikasi &amp; Profil Penyewa
          </h1>
          <p className="text-sm text-[#5a6b78] mt-1">
            Kelola data akun dan kelengkapan identitas legalitas sebelum mengajukan penyewaan aset.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="p-8 text-center text-xs text-[#5a6b78] bg-white rounded-2xl border border-[#d9e1e7]">
              Memuat profil dan status verifikasi...
            </div>
          }
        >
          <VerificationContent searchParams={searchParams} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
