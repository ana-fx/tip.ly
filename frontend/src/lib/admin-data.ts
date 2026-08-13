import { authedFetch } from './api'

export type AdminStats = {
  totalUsers: number
  totalPaidAmount: number
  totalPaidCount: number
  todayPaidAmount: number
  todayPaidCount: number
  pendingWithdrawalCount: number
}

export type AdminUser = {
  id: string
  username: string
  displayName: string
  email: string
  isAdmin: boolean
  suspended: boolean
  createdAt: string
}

export type AdminDonation = {
  id: string
  recipientUsername: string
  donorName: string
  message: string
  amount: number
  status: string
  createdAt: string
}

export type AdminWithdrawal = {
  id: string
  username: string
  amount: number
  bankName: string
  accountNumber: string
  accountHolder: string
  status: string
  createdAt: string
}

export function getAdminStats(token: string): Promise<AdminStats | null> {
  return authedFetch<AdminStats | null>('/api/admin/stats', token, null)
}

export function getAdminUsers(token: string): Promise<AdminUser[]> {
  return authedFetch<AdminUser[]>('/api/admin/users', token, [])
}

export function getAdminDonations(token: string): Promise<AdminDonation[]> {
  return authedFetch<AdminDonation[]>('/api/admin/donations', token, [])
}

export function getAdminWithdrawals(token: string): Promise<AdminWithdrawal[]> {
  return authedFetch<AdminWithdrawal[]>('/api/admin/withdrawals', token, [])
}
