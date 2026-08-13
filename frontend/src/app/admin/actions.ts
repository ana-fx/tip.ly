'use server'

import { revalidatePath } from 'next/cache'
import { authedAction } from '@/lib/server-action'

export async function setUserSuspended(userId: string, suspended: boolean) {
  const result = await authedAction(`/api/admin/users/${userId}/suspended`, {
    method: 'PATCH',
    body: { suspended },
    defaultError: 'Gagal mengubah status user.',
  })
  if (result.ok) {
    revalidatePath('/admin/users')
  }
  return result
}

export async function updateWithdrawalStatus(withdrawalId: string, status: 'completed' | 'rejected' | 'pending') {
  const result = await authedAction(`/api/admin/withdrawals/${withdrawalId}/status`, {
    method: 'PATCH',
    body: { status },
    defaultError: 'Gagal mengubah status penarikan.',
  })
  if (result.ok) {
    revalidatePath('/admin/withdrawals')
    revalidatePath('/admin')
  }
  return result
}
