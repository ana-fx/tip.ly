'use server'

import { revalidatePath } from 'next/cache'
import { authedAction, type ActionResult } from '@/lib/server-action'
import type { AlertPosition } from '@/lib/dashboard-data'

export async function updateAlertPosition(position: AlertPosition): Promise<ActionResult> {
  const result = await authedAction('/api/me/alert-position', {
    method: 'PATCH',
    body: { position },
    defaultError: 'Gagal menyimpan posisi alert.',
  })
  if (result.ok) {
    revalidatePath('/dashboard/settings')
  }
  return result
}
