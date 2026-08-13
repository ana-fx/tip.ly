import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DonationPage from '@/components/ui/donation-page'
import { API_URL, avatarSrc } from '@/lib/api'
import { donate } from './actions'

// Halaman lain di root ('login', 'dashboard', 'privacy', 'terms', 'register')
// sudah punya folder rute masing-masing, jadi Next.js selalu mencocokkan itu
// duluan sebelum jatuh ke segmen dinamis [username] ini — tidak akan bentrok.
type PublicProfile = {
  username: string
  displayName: string
  avatarUrl: string
  goalAmount: number
  goalLabel: string
  goalProgress: number
}

async function getPublicProfile(username: string): Promise<PublicProfile | null> {
  try {
    const response = await fetch(`${API_URL}/api/users/${encodeURIComponent(username)}/public`, {
      cache: 'no-store',
    })
    if (!response.ok) return null
    return (await response.json()) as PublicProfile
  } catch {
    return null
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>
}): Promise<Metadata> {
  const { username } = await params
  const profile = await getPublicProfile(username)
  if (!profile) {
    return { title: 'tip.ly' }
  }
  return {
    title: `Dukung ${profile.displayName} — tip.ly`,
    description: `Kirim dukungan untuk ${profile.displayName} di tip.ly.`,
  }
}

export default async function UserDonationPage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const profile = await getPublicProfile(username)

  if (!profile) {
    notFound()
  }

  const donateAction = donate.bind(null, profile.username)

  return (
    <DonationPage
      displayName={profile.displayName}
      username={profile.username}
      avatarUrl={avatarSrc(profile.avatarUrl)}
      donateAction={donateAction}
      goalAmount={profile.goalAmount}
      goalLabel={profile.goalLabel}
      goalProgress={profile.goalProgress}
    />
  )
}
