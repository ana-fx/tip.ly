import type { Metadata } from 'next'
import { Users, Wallet, TrendingUp, Clock } from 'lucide-react'
import { getAdminStats } from '@/lib/admin-data'
import { requireSessionToken } from '@/lib/session'
import { formatRupiah } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { PageShell } from '@/components/ui/page-shell'

export const metadata: Metadata = {
  title: 'Admin — tip.ly',
  description: 'Ringkasan platform tip.ly.',
}

export default async function AdminOverviewPage() {
  const token = await requireSessionToken()
  const stats = await getAdminStats(token)

  return (
    <PageShell title="Ringkasan Admin">
      {!stats ? (
        <p className="text-[10px] text-slate-500">Gagal mengambil statistik.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <div className="flex items-center gap-2 text-slate-400">
              <Users className="h-4 w-4" />
              <span className="text-[10px]">Total Creator</span>
            </div>
            <p className="mt-3 text-xl">{stats.totalUsers}</p>
          </Card>

          <Card>
            <div className="flex items-center gap-2 text-slate-400">
              <TrendingUp className="h-4 w-4" />
              <span className="text-[10px]">Total Donasi Masuk (paid)</span>
            </div>
            <p className="mt-3 text-xl text-cyan-300">{formatRupiah(stats.totalPaidAmount)}</p>
            <p className="mt-1 text-[9px] text-slate-500">{stats.totalPaidCount} transaksi</p>
          </Card>

          <Card>
            <div className="flex items-center gap-2 text-slate-400">
              <TrendingUp className="h-4 w-4" />
              <span className="text-[10px]">Donasi Hari Ini</span>
            </div>
            <p className="mt-3 text-xl text-cyan-300">{formatRupiah(stats.todayPaidAmount)}</p>
            <p className="mt-1 text-[9px] text-slate-500">{stats.todayPaidCount} transaksi</p>
          </Card>

          <Card>
            <div className="flex items-center gap-2 text-slate-400">
              <Clock className="h-4 w-4" />
              <span className="text-[10px]">Penarikan Menunggu</span>
            </div>
            <p className="mt-3 text-xl" style={{ color: stats.pendingWithdrawalCount > 0 ? '#fde047' : undefined }}>
              {stats.pendingWithdrawalCount}
            </p>
            {stats.pendingWithdrawalCount > 0 && (
              <a href="/admin/withdrawals" className="mt-2 inline-block text-[9px] text-cyan-300 hover:text-white">
                Proses sekarang →
              </a>
            )}
          </Card>
        </div>
      )}

      <p className="mt-6 flex items-center gap-2 text-[9px] text-slate-500">
        <Wallet className="h-3 w-3" />
        Data ini mencakup semua creator di platform tip.ly.
      </p>
    </PageShell>
  )
}
