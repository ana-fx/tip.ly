import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { pixelFont } from '@/lib/fonts'
import { AvatarUploadForm } from './avatar-upload-form'

export const metadata: Metadata = {
  title: 'Pengaturan — tip.ly',
  description: 'Kelola informasi akun tip.ly kamu.',
}

const API_URL = process.env.API_URL ?? 'http://localhost:8080'

type Me = {
  username: string
  displayName: string
  email: string
  avatarUrl: string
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

export default async function PengaturanPage() {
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
    <main className={`min-h-screen bg-black px-4 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="mb-8 text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
          Pengaturan
        </h1>

        <div className="mb-6">
          <AvatarUploadForm
            currentAvatarUrl={me.avatarUrl ? `${API_URL}${me.avatarUrl}` : null}
            displayName={me.displayName}
          />
        </div>

        <div className="border-2 border-white/20 p-5">
          <p className="text-[10px] text-slate-400">Username</p>
          <p className="mt-1.5 text-xs">{me.username}</p>

          <p className="mt-4 text-[10px] text-slate-400">Nama tampilan</p>
          <p className="mt-1.5 text-xs">{me.displayName}</p>

          <p className="mt-4 text-[10px] text-slate-400">Email</p>
          <p className="mt-1.5 truncate text-xs">{me.email}</p>
        </div>

        <p className="mt-4 text-[9px] leading-relaxed text-slate-500">
          Mengubah username, nama tampilan, dan email belum tersedia. Fitur ini akan ditambahkan di update berikutnya.
        </p>
      </div>
    </main>
  )
}
