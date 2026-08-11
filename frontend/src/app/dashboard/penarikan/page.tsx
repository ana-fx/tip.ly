import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { Wallet } from 'lucide-react'
import { pixelFont } from '@/lib/fonts'
import { WithdrawalForm } from './withdrawal-form'

export const metadata: Metadata = {
  title: 'Penarikan Dana — tip.ly',
  description: 'Tarik saldo donasi kamu.',
}

const API_URL = process.env.API_URL ?? 'http://localhost:8080'

type Withdrawal = {
  id: string
  amount: number
  bankName: string
  accountNumber: string
  accountHolder: string
  status: string
  createdAt: string
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Menunggu',
  processing: 'Diproses',
  completed: 'Selesai',
  rejected: 'Ditolak',
}

const STATUS_CLASS: Record<string, string> = {
  pending: 'border-yellow-300 text-yellow-300',
  processing: 'border-cyan-300 text-cyan-300',
  completed: 'border-green-400 text-green-400',
  rejected: 'border-red-400 text-red-400',
}

async function getBalance(token: string): Promise<number> {
  try {
    const response = await fetch(`${API_URL}/api/me/balance`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
    if (!response.ok) return 0
    const data = (await response.json()) as { balance: number }
    return data.balance
  } catch {
    return 0
  }
}

async function getWithdrawals(token: string): Promise<Withdrawal[]> {
  try {
    const response = await fetch(`${API_URL}/api/me/withdrawals`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
    if (!response.ok) return []
    return (await response.json()) as Withdrawal[]
  } catch {
    return []
  }
}

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default async function PenarikanPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value

  if (!token) {
    redirect('/login')
  }

  const balance = await getBalance(token)
  const withdrawals = await getWithdrawals(token)

  return (
    <main className={`min-h-screen bg-black px-4 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="mb-8 text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
          Penarikan Dana
        </h1>

        <div className="mb-6 flex items-center gap-2 border-2 border-white/20 p-5">
          <Wallet className="h-4 w-4 text-slate-400" />
          <div>
            <p className="text-[10px] text-slate-400">Saldo bisa ditarik</p>
            <p className="mt-1 text-lg text-cyan-300">{formatRupiah(balance)}</p>
          </div>
        </div>

        <div className="mb-8">
          <WithdrawalForm balance={balance} />
          <p className="mt-3 text-[9px] leading-relaxed text-slate-500">
            Permintaan pencairan dana saat ini diproses oleh tim tip.ly. Waktu proses 3 hari setelah permintaan.
          </p>
        </div>

        <h2 className="mb-3 text-[10px] text-slate-400">Riwayat Penarikan</h2>
        {withdrawals.length === 0 ? (
          <p className="text-[10px] text-slate-500">Belum ada permintaan penarikan.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {withdrawals.map((wd) => (
              <div key={wd.id} className="flex items-start justify-between gap-4 border-2 border-white/20 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs">{wd.bankName}</p>
                    <span
                      className={`border px-1.5 py-0.5 text-[8px] uppercase ${STATUS_CLASS[wd.status] ?? 'border-slate-500 text-slate-400'}`}
                    >
                      {STATUS_LABEL[wd.status] ?? wd.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[10px] text-slate-400">
                    {wd.accountNumber} — {wd.accountHolder}
                  </p>
                  <p className="mt-1.5 text-[9px] text-slate-500">{formatDate(wd.createdAt)}</p>
                </div>
                <p className="flex-shrink-0 text-xs text-cyan-300">{formatRupiah(wd.amount)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
