'use server'

import { authedAction, type ActionResult } from '@/lib/server-action'

export async function replayDonation(donationId: string): Promise<ActionResult> {
  return authedAction(`/api/me/donations/${donationId}/replay`, {
    method: 'POST',
    defaultError: 'Gagal menampilkan ulang donasi.',
  })
}
