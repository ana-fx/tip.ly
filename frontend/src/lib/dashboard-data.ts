import { redirect } from 'next/navigation'
import { authedFetch } from './api'

export { API_URL, PUBLIC_API_URL, avatarSrc } from './api'

export type Me = {
  username: string
  displayName: string
  email: string
  avatarUrl: string
  overlayToken: string
  isAdmin: boolean
  alertPosition: AlertPosition
  goalAmount: number
  goalLabel: string
  goalProgress: number
}

export type AlertPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center'

export type Donation = {
  id: string
  donorName: string
  message: string
  amount: number
  status: string
  createdAt: string
}

export type Withdrawal = {
  id: string
  amount: number
  bankName: string
  accountNumber: string
  accountHolder: string
  status: string
  createdAt: string
}

export function getMe(token: string): Promise<Me | null> {
  return authedFetch<Me | null>('/api/me', token, null)
}

export async function requireMe(token: string): Promise<Me> {
  const me = await getMe(token)
  if (!me) {
    redirect('/login')
  }
  return me
}

export function getDonations(token: string): Promise<Donation[]> {
  return authedFetch<Donation[]>('/api/me/donations', token, [])
}

export function getWithdrawals(token: string): Promise<Withdrawal[]> {
  return authedFetch<Withdrawal[]>('/api/me/withdrawals', token, [])
}

export async function getBalance(token: string): Promise<number> {
  const data = await authedFetch<{ balance: number }>('/api/me/balance', token, { balance: 0 })
  return data.balance
}
