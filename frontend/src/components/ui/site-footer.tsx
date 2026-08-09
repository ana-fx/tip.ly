import Link from 'next/link'
import { Heart } from 'lucide-react'
import { pixelFont } from '@/lib/fonts'

export const SiteFooter = () => {
  const year = new Date().getFullYear()

  return (
    <footer className={`border-t border-white/10 bg-black px-6 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 text-center sm:flex-row sm:items-start sm:justify-between sm:text-left">
        <div>
          <div className="flex items-center justify-center gap-2 sm:justify-start">
            <Heart className="h-5 w-5 text-cyan-300" />
            <span className="text-base font-bold">tip.ly</span>
          </div>
          <p className="mt-3 max-w-xs text-[10px] leading-relaxed text-slate-400">
            Platform dukungan untuk kreator Indonesia.
          </p>
          <div className="mt-4 flex items-center justify-center gap-4 sm:justify-start">
            <a
              href="#"
              aria-label="Instagram tip.ly"
              className="text-slate-300 hover:text-cyan-300"
            >
              <InstagramIcon className="h-5 w-5" />
            </a>
            <a
              href="#"
              aria-label="TikTok tip.ly"
              className="text-slate-300 hover:text-cyan-300"
            >
              <TikTokIcon className="h-5 w-5" />
            </a>
          </div>
        </div>

        <nav className="flex flex-col items-center gap-3 text-[10px] sm:items-end">
          <Link href="/login" className="text-slate-300 hover:text-cyan-300">
            Masuk
          </Link>
          <Link href="/privacy" className="text-slate-300 hover:text-cyan-300">
            Kebijakan Privasi
          </Link>
          <Link href="/terms" className="text-slate-300 hover:text-cyan-300">
            Syarat & Ketentuan
          </Link>
        </nav>
      </div>

      <p className="mt-8 text-center text-[9px] text-slate-500">
        © {year} tip.ly. Semua hak dilindungi.
      </p>
    </footer>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M16.5 2h-3v13.2a3.3 3.3 0 1 1-2.6-3.23V8.9a6.3 6.3 0 1 0 5.6 6.26V9.1a7.9 7.9 0 0 0 4.6 1.47V7.6a4.85 4.85 0 0 1-4.6-3.2V2Z" />
    </svg>
  )
}
