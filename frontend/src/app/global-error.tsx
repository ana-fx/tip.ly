'use client'

import { pixelFont } from '@/lib/fonts'

// global-error menggantikan seluruh root layout saat layout itu sendiri
// error, jadi harus mendefinisikan <html>/<body> sendiri dan sengaja dibuat
// minimal (tidak memakai SiteHeader/SiteFooter) supaya tidak ikut gagal
// kalau masalahnya ada di komponen bersama tersebut.
export default function GlobalError({
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return (
    <html lang="en">
      <body className={`flex min-h-screen flex-col items-center justify-center gap-4 bg-black px-4 text-center text-white ${pixelFont.className}`}>
        <p className="text-[10px] text-slate-500">500</p>
        <h1 className="text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
          Terjadi kesalahan fatal
        </h1>
        <p className="max-w-xs text-[10px] leading-relaxed text-slate-400">
          Aplikasi mengalami masalah serius. Coba muat ulang halaman.
        </p>
        <button
          type="button"
          onClick={retry}
          className="mt-2 border-2 border-white px-4 py-2 text-[10px] hover:bg-white hover:text-black"
        >
          Coba Lagi
        </button>
      </body>
    </html>
  )
}
