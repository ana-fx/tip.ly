import type { Metadata } from 'next'
import { Wallet } from 'lucide-react'
import { getAdminWithdrawals } from '@/lib/admin-data'
import { requireSessionToken } from '@/lib/session'
import { formatRupiah, formatDate } from '@/lib/format'
import { WITHDRAWAL_STATUS_LABEL, WITHDRAWAL_STATUS_CLASS } from '@/lib/status'
import { EmptyState } from '@/components/ui/empty-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActivityRow } from '@/components/ui/activity-row'
import { PageShell } from '@/components/ui/page-shell'
import { StatusActions } from './status-actions'

export const metadata: Metadata = {
  title: 'Admin — Penarikan Dana — tip.ly',
  description: 'Kelola permintaan penarikan dana dari semua creator.',
}

export default async function AdminWithdrawalsPage() {
  const token = await requireSessionToken()
  const withdrawals = await getAdminWithdrawals(token)

  return (
    <PageShell title={`Penarikan Dana (${withdrawals.length})`}>
      {withdrawals.length === 0 ? (
        <EmptyState icon={Wallet} title="Belum ada permintaan penarikan." description="Permintaan dari creator akan muncul di sini." />
      ) : (
        <div className="flex flex-col gap-3">
          {withdrawals.map((wd) => (
            <ActivityRow
              key={wd.id}
              amount={formatRupiah(wd.amount)}
              action={wd.status === 'pending' ? <StatusActions withdrawalId={wd.id} /> : undefined}
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs">{wd.username}</p>
                <StatusBadge status={wd.status} labels={WITHDRAWAL_STATUS_LABEL} colors={WITHDRAWAL_STATUS_CLASS} />
              </div>
              <p className="mt-1.5 text-[10px] text-slate-400">
                {wd.bankName} — {wd.accountNumber} — {wd.accountHolder}
              </p>
              <p className="mt-1.5 text-[9px] text-slate-500">{formatDate(wd.createdAt)}</p>
            </ActivityRow>
          ))}
        </div>
      )}
    </PageShell>
  )
}
