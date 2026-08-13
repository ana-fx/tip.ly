'use client'

import { ActionButton } from '@/components/ui/action-button'
import { setUserSuspended } from '../actions'

export function SuspendButton({ userId, suspended }: { userId: string; suspended: boolean }) {
  return (
    <ActionButton onAction={() => setUserSuspended(userId, !suspended)} variant={suspended ? 'green' : 'red'}>
      {suspended ? 'Aktifkan' : 'Suspend'}
    </ActionButton>
  )
}
