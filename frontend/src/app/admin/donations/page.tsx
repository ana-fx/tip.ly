import type { Metadata } from 'next'
import { Gift } from 'lucide-react'
import { getAdminDonations } from '@/lib/admin-data'
import { requireSessionToken } from '@/lib/session'
import { formatRupiah, formatDate } from '@/lib/format'
import { DONATION_STATUS_LABEL, DONATION_STATUS_CLASS } from '@/lib/status'
import { EmptyState } from '@/components/ui/empty-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActivityRow } from '@/components/ui/activity-row'
import { PageShell } from '@/components/ui/page-shell'

export const metadata: Metadata = {
  title: 'Admin — Donasi — tip.ly',
  description: 'Semua donasi yang masuk di platform tip.ly.',
}

export default async function AdminDonationsPage() {
  const token = await requireSessionToken()
  const donations = await getAdminDonations(token)

  return (
    <PageShell title={`Donasi (${donations.length})`}>
      {donations.length === 0 ? (
        <EmptyState icon={Gift} title="Belum ada donasi masuk." description="Donasi dari seluruh creator akan muncul di sini." />
      ) : (
        <div className="flex flex-col gap-3">
          {donations.map((d) => (
            <ActivityRow key={d.id} amount={formatRupiah(d.amount)}>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs">{d.donorName}</p>
                <span className="text-[9px] text-slate-500">→ {d.recipientUsername}</span>
                <StatusBadge status={d.status} labels={DONATION_STATUS_LABEL} colors={DONATION_STATUS_CLASS} />
              </div>
              {d.message && <p className="mt-1.5 text-[10px] text-slate-400">{d.message}</p>}
              <p className="mt-1.5 text-[9px] text-slate-500">{formatDate(d.createdAt)}</p>
            </ActivityRow>
          ))}
        </div>
      )}
    </PageShell>
  )
}
