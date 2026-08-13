import type { Metadata } from 'next'
import { Gift } from 'lucide-react'
import { getDonations } from '@/lib/dashboard-data'
import { requireSessionToken } from '@/lib/session'
import { formatRupiah, formatDate } from '@/lib/format'
import { DONATION_STATUS_LABEL, DONATION_STATUS_CLASS } from '@/lib/status'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActivityRow } from '@/components/ui/activity-row'
import { PageShell } from '@/components/ui/page-shell'
import { ReplayButton } from './replay-button'

export const metadata: Metadata = {
  title: 'Donasi — tip.ly',
  description: 'Riwayat donasi yang kamu terima.',
}

export default async function DonationsPage() {
  const token = await requireSessionToken()
  const donations = await getDonations(token)
  const paid = donations.filter((d) => d.status === 'paid')
  const totalPaid = paid.reduce((sum, d) => sum + d.amount, 0)
  const pendingCount = donations.filter((d) => d.status === 'pending').length

  return (
    <PageShell title="Donasi">
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-[10px] text-slate-400">Total donasi lunas</p>
          <p className="mt-2 text-lg text-cyan-300">{formatRupiah(totalPaid)}</p>
        </Card>
        <Card>
          <p className="text-[10px] text-slate-400">Jumlah donasi lunas</p>
          <p className="mt-2 text-lg">{paid.length}</p>
        </Card>
        <Card>
          <p className="text-[10px] text-slate-400">Menunggu pembayaran</p>
          <p className="mt-2 text-lg text-yellow-300">{pendingCount}</p>
        </Card>
      </div>

      {donations.length === 0 ? (
        <EmptyState
          icon={Gift}
          className="py-16"
          title="Belum ada donasi masuk."
          description="Bagikan link halaman kamu supaya penggemar bisa mulai kirim dukungan."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {donations.map((d) => (
            <ActivityRow
              key={d.id}
              amount={formatRupiah(d.amount)}
              action={d.status === 'paid' ? <ReplayButton donationId={d.id} /> : undefined}
            >
              <div className="flex items-center gap-2">
                <p className="text-xs">{d.donorName}</p>
                <StatusBadge status={d.status} labels={DONATION_STATUS_LABEL} colors={DONATION_STATUS_CLASS} />
              </div>
              {d.message && <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400">{d.message}</p>}
              <p className="mt-1.5 text-[9px] text-slate-500">{formatDate(d.createdAt)}</p>
            </ActivityRow>
          ))}
        </div>
      )}
    </PageShell>
  )
}
