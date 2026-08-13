'use server'

import { revalidatePath } from 'next/cache'
import { authedAction } from '@/lib/server-action'

export type GoalFormState = {
  error?: string
  success?: boolean
}

async function saveGoal(amount: number, label: string, reset: boolean): Promise<GoalFormState> {
  const result = await authedAction('/api/me/goal', {
    method: 'PATCH',
    body: { amount, label, reset },
    defaultError: 'Gagal menyimpan target donasi.',
  })
  if (!result.ok) {
    return { error: result.error }
  }

  revalidatePath('/dashboard/settings')
  return { success: true }
}

export async function updateGoal(_prevState: GoalFormState, formData: FormData): Promise<GoalFormState> {
  const amount = Number(formData.get('amount') ?? 0)
  const label = String(formData.get('label') ?? '')

  if (!Number.isFinite(amount) || amount < 0) {
    return { error: 'Nominal target tidak valid.' }
  }

  return saveGoal(amount, label, false)
}

export async function resetGoal(amount: number, label: string): Promise<GoalFormState> {
  return saveGoal(amount, label, true)
}

export async function turnOffGoal(): Promise<GoalFormState> {
  return saveGoal(0, '', false)
}
