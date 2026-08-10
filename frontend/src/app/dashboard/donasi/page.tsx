import type { Metadata } from 'next'
import { Gift } from 'lucide-react'
import { pixelFont } from '@/lib/fonts'

export const metadata: Metadata = {
  title: 'Donasi — tip.ly',
  description: 'Riwayat donasi yang kamu terima.',
}

export default function DonasiPage() {
  return (
    <main className={`min-h-screen bg-black px-4 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="mb-8 text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
          Donasi
        </h1>

        <div className="flex flex-col items-center gap-3 border-2 border-dashed border-white/20 py-16 text-center">
          <Gift className="h-6 w-6 text-slate-500" />
          <p className="text-[10px] text-slate-300">Fitur ini belum tersedia.</p>
          <p className="max-w-xs text-[9px] leading-relaxed text-slate-500">
            Riwayat donasi lengkap akan tampil di sini begitu integrasi pembayaran siap.
          </p>
        </div>
      </div>
    </main>
  )
}
