import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#d9e1e7] bg-white text-[#5a6b78]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#e9eff3]">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Logo SewaAset"
                className="h-9 w-auto object-contain"
              />
              <span className="font-extrabold text-base text-[#0a4a56]">SewaAset</span>
            </div>
            <p className="text-xs text-[#5a6b78] max-w-sm leading-relaxed">
              Platform penyewaan aset properti, gedung pertemuan, lahan terbuka, dan ruang operasional dengan jadwal transparan, pembayaran terintegrasi, dan penerbitan kontrak PKS otomatis.
            </p>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-[#16222b]">Eksplorasi</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-[#0e6b7a] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/katalog" className="hover:text-[#0e6b7a] transition-colors">
                  Katalog Aset
                </Link>
              </li>
              <li>
                <Link href="/penyewa/ajukan" className="hover:text-[#0e6b7a] transition-colors">
                  Ajukan Penyewaan
                </Link>
              </li>
            </ul>
          </div>

          {/* Renter Account */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-[#16222b]">Area Penyewa</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/penyewa/dashboard" className="hover:text-[#0e6b7a] transition-colors">
                  Dashboard Penyewa
                </Link>
              </li>
              <li>
                <Link href="/penyewa/verifikasi" className="hover:text-[#0e6b7a] transition-colors">
                  Verifikasi &amp; Profil
                </Link>
              </li>
              <li>
                <Link href="/masuk" className="hover:text-[#0e6b7a] transition-colors">
                  Masuk Akun
                </Link>
              </li>
              <li>
                <Link href="/daftar" className="hover:text-[#0e6b7a] transition-colors">
                  Buat Akun Baru
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Payment */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-[#16222b]">Standar Layanan</h4>
            <ul className="space-y-2 text-xs text-[#5a6b78]">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0e6b7a] shrink-0" />
                <span>Kalender ketersediaan anti-bentrok</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0e6b7a] shrink-0" />
                <span>Pembayaran mudah melalui Xendit</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0e6b7a] shrink-0" />
                <span>Dokumen PKS terbit setelah pelunasan</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5a6b78]">
          <p>© 2026 SewaAset — Sistem Informasi Penyewaan Aset Kelompok 10.</p>
          <p className="text-[11px]">
            Seluruh proses penyewaan dan pembayaran tercatat secara resmi.
          </p>
        </div>
      </div>
    </footer>
  );
}
