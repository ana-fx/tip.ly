'use client'

import { ActionButton } from '@/components/ui/action-button'
import { updateWithdrawalStatus } from '../actions'

export function StatusActions({ withdrawalId }: { withdrawalId: string }) {
  return (
    <div className="flex flex-shrink-0 gap-2">
      <ActionButton onAction={() => updateWithdrawalStatus(withdrawalId, 'completed')} variant="green">
        Selesai
      </ActionButton>
      <ActionButton onAction={() => updateWithdrawalStatus(withdrawalId, 'rejected')} variant="red">
        Tolak
      </ActionButton>
    </div>
  )
}
