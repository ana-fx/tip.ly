import Link from 'next/link'
import { Heart } from 'lucide-react'
import { pixelFont } from '@/lib/fonts'

export const SiteHeader = () => (
  <header className={`border-b border-white/10 bg-black px-6 py-4 text-white ${pixelFont.className}`}>
    <div className="mx-auto flex max-w-7xl items-center justify-between">
      <Link href="/" className="flex items-center gap-2">
        <Heart className="h-5 w-5 text-cyan-300" />
        <span className="text-base font-bold">tip.ly</span>
      </Link>
      <Link href="/login" className="text-[10px] font-semibold text-white hover:text-cyan-300">
        Masuk
      </Link>
    </div>
  </header>
)
