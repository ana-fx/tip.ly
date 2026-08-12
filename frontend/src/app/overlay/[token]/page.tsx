import type { Metadata } from 'next'
import { OverlayWidget } from '@/components/ui/overlay-widget'

export const metadata: Metadata = {
  title: 'Overlay — tip.ly',
  robots: { index: false, follow: false },
}

export default async function OverlayPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params

  return <OverlayWidget token={token} />
}
