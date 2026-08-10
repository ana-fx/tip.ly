import type { Metadata } from 'next'
import { Wallet } from 'lucide-react'
import { pixelFont } from '@/lib/fonts'

export const metadata: Metadata = {
  title: 'Penarikan Dana — tip.ly',
  description: 'Tarik saldo donasi kamu.',
}

export default function PenarikanPage() {
  return (
    <main className={`min-h-screen bg-black px-4 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="mb-8 text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
          Penarikan Dana
        </h1>

        <div className="flex flex-col items-center gap-3 border-2 border-dashed border-white/20 py-16 text-center">
          <Wallet className="h-6 w-6 text-slate-500" />
          <p className="text-[10px] text-slate-300">Fitur ini belum tersedia.</p>
          <p className="max-w-xs text-[9px] leading-relaxed text-slate-500">
            Permintaan penarikan dana saat ini diproses manual oleh tim tip.ly. Waktu proses 3 hari setelah permintaan.
          </p>
        </div>
      </div>
    </main>
  )
}
