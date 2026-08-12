import type { Metadata } from 'next'
import { Wallet } from 'lucide-react'
import { pixelFont } from '@/lib/fonts'
import { getBalance, getWithdrawals } from '@/lib/dashboard-data'
import { requireSessionToken } from '@/lib/session'
import { formatRupiah, formatDate } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActivityRow } from '@/components/ui/activity-row'
import { WithdrawalForm } from './withdrawal-form'

export const metadata: Metadata = {
  title: 'Penarikan Dana — tip.ly',
  description: 'Tarik saldo donasi kamu.',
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

export default async function WithdrawalPage() {
  const token = await requireSessionToken()
  const balance = await getBalance(token)
  const withdrawals = await getWithdrawals(token)

  return (
    <main className={`min-h-screen bg-black px-4 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="mb-8 text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
          Penarikan Dana
        </h1>

        <Card className="mb-6 flex items-center gap-2">
          <Wallet className="h-4 w-4 text-slate-400" />
          <div>
            <p className="text-[10px] text-slate-400">Saldo bisa ditarik</p>
            <p className="mt-1 text-lg text-cyan-300">{formatRupiah(balance)}</p>
          </div>
        </Card>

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
              <ActivityRow key={wd.id} amount={formatRupiah(wd.amount)}>
                <div className="flex items-center gap-2">
                  <p className="text-xs">{wd.bankName}</p>
                  <StatusBadge status={wd.status} labels={STATUS_LABEL} colors={STATUS_CLASS} />
                </div>
                <p className="mt-1.5 text-[10px] text-slate-400">
                  {wd.accountNumber} — {wd.accountHolder}
                </p>
                <p className="mt-1.5 text-[9px] text-slate-500">{formatDate(wd.createdAt)}</p>
              </ActivityRow>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
