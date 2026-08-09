import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { Wallet, Inbox } from 'lucide-react'
import { pixelFont } from '@/lib/fonts'
import { logout } from './actions'
import { CopyLinkButton } from './copy-link-button'

export const metadata: Metadata = {
  title: 'Dashboard — tip.ly',
  description: 'Kelola halaman dan donasi kamu.',
}

const API_URL = process.env.API_URL ?? 'http://localhost:8080'

type Me = {
  username: string
  displayName: string
  email: string
}

async function getMe(token: string): Promise<Me | null> {
  try {
    const response = await fetch(`${API_URL}/api/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
    if (!response.ok) return null
    return (await response.json()) as Me
  } catch {
    return null
  }
}

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value

  if (!token) {
    redirect('/login')
  }

  const me = await getMe(token)
  if (!me) {
    redirect('/login')
  }

  return (
    <main className={`min-h-screen flex-1 bg-black px-4 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-3xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400">Halo,</p>
            <h1 className="mt-1 text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
              {me.displayName}
            </h1>
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="border-2 border-white px-3 py-1.5 text-[10px] hover:bg-white hover:text-black"
            >
              Keluar
            </button>
          </form>
        </header>

        <section className="mb-6 flex items-center justify-between border-2 border-white/20 p-5">
          <div>
            <p className="text-[10px] text-slate-400">Halaman donasi kamu</p>
            <p className="mt-1.5 text-xs text-cyan-300">tip.ly/{me.username}</p>
          </div>
          <CopyLinkButton path={`/${me.username}`} />
        </section>

        <section className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="border-2 border-white/20 p-5">
            <div className="flex items-center gap-2 text-slate-400">
              <Wallet className="h-4 w-4" />
              <span className="text-[10px]">Saldo</span>
            </div>
            <p className="mt-3 text-xl">Rp 0</p>
            <button
              type="button"
              disabled
              className="mt-4 w-full border-2 border-white/20 px-3 py-2 text-[10px] text-slate-500"
            >
              Tarik dana
            </button>
          </div>

          <div className="border-2 border-white/20 p-5">
            <p className="text-[10px] text-slate-400">Email</p>
            <p className="mt-1.5 truncate text-xs">{me.email}</p>
            <p className="mt-4 text-[10px] text-slate-400">Username</p>
            <p className="mt-1.5 text-xs">{me.username}</p>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-[10px] text-slate-400">Donasi Terbaru</h2>
          <div className="flex flex-col items-center gap-3 border-2 border-dashed border-white/20 py-12 text-center">
            <Inbox className="h-6 w-6 text-slate-500" />
            <p className="text-[10px] text-slate-300">Belum ada donasi masuk.</p>
            <p className="max-w-xs text-[9px] leading-relaxed text-slate-500">
              Bagikan link halaman kamu supaya penggemar bisa mulai kirim dukungan.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
