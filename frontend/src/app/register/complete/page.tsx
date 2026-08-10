import type { Metadata } from 'next'
import Link from 'next/link'
import RegisterCompleteCard from '@/components/ui/register-complete-card'
import { pixelFont } from '@/lib/fonts'
import { completeRegistration } from './actions'

export const metadata: Metadata = {
  title: 'Lengkapi Akun — tip.ly',
  description: 'Lengkapi akun creator tip.ly kamu.',
}

const API_URL = process.env.API_URL ?? 'http://localhost:8080'

async function resolveToken(token: string): Promise<{ email: string } | null> {
  try {
    const response = await fetch(
      `${API_URL}/api/auth/register-token?token=${encodeURIComponent(token)}`,
      { cache: 'no-store' }
    )
    if (!response.ok) return null
    return (await response.json()) as { email: string }
  } catch {
    return null
  }
}

export default async function RegisterCompletePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams

  const resolved = token ? await resolveToken(token) : null

  if (!token || !resolved) {
    return (
      <div
        className={pixelFont.className}
        style={{
          minHeight: '100dvh',
          background: '#000',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          padding: '20px',
          textAlign: 'center',
        }}
      >
        <p style={{ fontSize: '0.7rem', textShadow: '2px 2px 0px #ff00ff' }}>
          Link tidak valid atau sudah kedaluwarsa.
        </p>
        <Link href="/login" style={{ fontSize: '0.6rem', color: '#22d3ee' }}>
          Kembali ke halaman masuk
        </Link>
      </div>
    )
  }

  return (
    <RegisterCompleteCard
      email={resolved.email}
      token={token}
      completeAction={completeRegistration}
    />
  )
}
