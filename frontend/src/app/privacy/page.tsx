import type { Metadata } from 'next'
import Link from 'next/link'
import { pixelFont } from '@/lib/fonts'
import { SiteHeader } from '@/components/ui/site-header'
import { SiteFooter } from '@/components/ui/site-footer'

export const metadata: Metadata = {
  title: 'Kebijakan Privasi — tip.ly',
  description: 'Kebijakan privasi tip.ly.',
}

export default function PrivacyPage() {
  return (
    <>
    <SiteHeader />
    <main className={`flex-1 bg-black px-4 py-16 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-2xl">
        <Link href="/" className="text-[10px] text-slate-400 hover:text-cyan-300">
          ← Kembali
        </Link>

        <h1 className="mt-6 text-2xl" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
          Kebijakan Privasi
        </h1>
        <p className="mt-3 text-[10px] text-slate-400">
          Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>

        <div className="mt-10 space-y-8 text-[10px] leading-relaxed text-slate-300">
          <section>
            <h2 className="text-xs text-white">1. Data yang kami kumpulkan</h2>
            <p className="mt-3">
              Saat kamu mendaftar sebagai creator, kami menyimpan username, nama tampilan, alamat email, dan
              password (dalam bentuk terenkripsi/hash, bukan teks polos). Saat ada donasi masuk, kami juga
              menyimpan nama pendukung (jika diisi), nominal, dan pesan donasi.
            </p>
          </section>

          <section>
            <h2 className="text-xs text-white">2. Penggunaan data</h2>
            <p className="mt-3">
              Data digunakan untuk mengoperasikan akun kamu, menampilkan halaman donasi publik, memproses
              pembayaran melalui payment gateway pihak ketiga, dan menghubungi kamu terkait akun atau pencairan
              dana.
            </p>
          </section>

          <section>
            <h2 className="text-xs text-white">3. Pembayaran</h2>
            <p className="mt-3">
              Pemrosesan pembayaran ditangani oleh penyedia payment gateway pihak ketiga. Kami tidak menyimpan
              data kartu pembayaran secara langsung di server kami.
            </p>
          </section>

          <section>
            <h2 className="text-xs text-white">4. Cookie</h2>
            <p className="mt-3">
              Kami menggunakan satu cookie sesi (httpOnly) untuk menjaga kamu tetap masuk ke akun. Cookie ini
              tidak digunakan untuk pelacakan iklan.
            </p>
          </section>

          <section>
            <h2 className="text-xs text-white">5. Hak kamu</h2>
            <p className="mt-3">
              Kamu bisa meminta perubahan atau penghapusan data akun kamu dengan menghubungi kami.
            </p>
          </section>

          <section>
            <h2 className="text-xs text-white">6. Kontak</h2>
            <p className="mt-3">
              Ada pertanyaan soal privasi? Hubungi kami melalui halaman kontak (segera hadir).
            </p>
          </section>
        </div>
      </div>
    </main>
    <SiteFooter />
    </>
  )
}
