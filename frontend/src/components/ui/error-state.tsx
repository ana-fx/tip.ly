import Link from 'next/link'
import { pixelFont } from '@/lib/fonts'

interface ErrorStateProps {
  code?: string
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  homeLabel?: string
}

// Tampilan bersama untuk semua halaman error (404, error boundary, global
// error) supaya stylingnya konsisten dan tidak diulang-ulang di tiap file.
export function ErrorState({
  code,
  title,
  description,
  actionLabel,
  onAction,
  homeLabel = 'Kembali ke Beranda',
}: ErrorStateProps) {
  return (
    <main
      className={`flex min-h-screen flex-1 flex-col items-center justify-center gap-4 bg-black px-4 py-24 text-center text-white ${pixelFont.className}`}
    >
      {code && <p className="text-[10px] text-slate-500">{code}</p>}
      <h1 className="text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
        {title}
      </h1>
      <p className="max-w-xs text-[10px] leading-relaxed text-slate-400">{description}</p>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        {onAction && actionLabel && (
          <button
            type="button"
            onClick={onAction}
            className="border-2 border-white px-4 py-2 text-[10px] hover:bg-white hover:text-black"
          >
            {actionLabel}
          </button>
        )}
        <Link
          href="/"
          className="border-2 border-white/30 px-4 py-2 text-[10px] text-slate-300 hover:border-white hover:text-white"
        >
          {homeLabel}
        </Link>
      </div>
    </main>
  )
}
