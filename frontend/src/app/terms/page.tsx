import type { Metadata } from 'next'
import Link from 'next/link'
import { pixelFont } from '@/lib/fonts'
import { SiteHeader } from '@/components/ui/site-header'
import { SiteFooter } from '@/components/ui/site-footer'

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan — tip.ly',
  description: 'Syarat dan ketentuan penggunaan tip.ly.',
}

export default function TermsPage() {
  return (
    <>
    <SiteHeader />
    <main className={`flex-1 bg-black px-4 py-16 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-2xl">
        <Link href="/" className="text-[10px] text-slate-400 hover:text-cyan-300">
          ← Kembali
        </Link>

        <h1 className="mt-6 text-2xl" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
          Syarat & Ketentuan
        </h1>
        <p className="mt-3 text-[10px] text-slate-400">
          Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>

        <div className="mt-10 space-y-8 text-[10px] leading-relaxed text-slate-300">
          <section>
            <h2 className="text-xs text-white">1. Tentang layanan</h2>
            <p className="mt-3">
              tip.ly adalah platform yang memungkinkan pendukung mengirim donasi langsung ke creator (streamer,
              musisi, dan kreator konten lain) melalui halaman donasi publik.
            </p>
          </section>

          <section>
            <h2 className="text-xs text-white">2. Akun creator</h2>
            <p className="mt-3">
              Kamu bertanggung jawab menjaga kerahasiaan password akun kamu. Informasi yang kamu isi (username,
              nama tampilan, email) harus akurat dan tidak menyesatkan.
            </p>
          </section>

          <section>
            <h2 className="text-xs text-white">3. Donasi</h2>
            <p className="mt-3">
              Donasi bersifat sukarela dan pada dasarnya tidak dapat dikembalikan (non-refundable), kecuali
              terjadi kesalahan teknis pada sistem pembayaran.
            </p>
          </section>

          <section>
            <h2 className="text-xs text-white">4. Pencairan dana</h2>
            <p className="mt-3">
              Permintaan pencairan dana saat ini diproses oleh tim tip.ly. Waktu proses 3 hari setelah permintaan.
            </p>
          </section>

          <section>
            <h2 className="text-xs text-white">5. Konten yang dilarang</h2>
            <p className="mt-3">
              Kamu tidak boleh menggunakan tip.ly untuk aktivitas ilegal, penipuan, atau konten yang melanggar
              hukum yang berlaku di Indonesia.
            </p>
          </section>

          <section>
            <h2 className="text-xs text-white">6. Perubahan layanan</h2>
            <p className="mt-3">
              Kami dapat mengubah atau menghentikan sebagian fitur layanan sewaktu-waktu, dengan atau tanpa
              pemberitahuan sebelumnya, terutama selama masa pengembangan awal.
            </p>
          </section>
        </div>
      </div>
    </main>
    <SiteFooter />
    </>
  )
}
