'use client'

import { Rotate3d } from 'lucide-react'
import { ActionButton } from '@/components/ui/action-button'
import { replayDonation } from './actions'

export function ReplayButton({ donationId }: { donationId: string }) {
  return (
    <ActionButton
      onAction={() => replayDonation(donationId)}
      variant="cyan"
      icon={Rotate3d}
      successLabel="Ditampilkan lagi"
    >
      Tampilkan lagi
    </ActionButton>
  )
}
