import type { Metadata } from 'next'
import Link from 'next/link'
import { Wallet, Inbox } from 'lucide-react'
import { pixelFont } from '@/lib/fonts'
import { requireMe, getDonations, avatarSrc } from '@/lib/dashboard-data'
import { requireSessionToken } from '@/lib/session'
import { formatRupiah } from '@/lib/format'
import { AvatarEdit } from '@/components/ui/avatar-edit'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { CopyLinkButton } from '@/components/ui/copy-link-button'

export const metadata: Metadata = {
  title: 'Dashboard — tip.ly',
  description: 'Kelola halaman dan donasi kamu.',
}

export default async function DashboardPage() {
  const token = await requireSessionToken()
  const me = await requireMe(token)
  const donations = await getDonations(token)
  const totalPaid = donations.filter((d) => d.status === 'paid').reduce((sum, d) => sum + d.amount, 0)
  const recent = donations.slice(0, 5)

  return (
    <main className={`min-h-screen flex-1 bg-black px-4 py-10 text-white ${pixelFont.className}`}>
      <div className="mx-auto w-full max-w-3xl">
        <header className="mb-8 flex items-center gap-4">
          <AvatarEdit avatarUrl={avatarSrc(me.avatarUrl)} displayName={me.displayName} />
          <div>
            <p className="text-[10px] text-slate-400">Halo,</p>
            <h1 className="mt-1 text-lg" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
              {me.displayName}
            </h1>
          </div>
        </header>

        <Card className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400">Halaman donasi kamu</p>
            <p className="mt-1.5 text-xs text-cyan-300">tip.ly/{me.username}</p>
          </div>
          <CopyLinkButton path={`/${me.username}`} />
        </Card>

        <section className="mb-6 grid gap-4 sm:grid-cols-2">
          <Card>
            <div className="flex items-center gap-2 text-slate-400">
              <Wallet className="h-4 w-4" />
              <span className="text-[10px]">Saldo</span>
            </div>
            <p className="mt-3 text-xl">{formatRupiah(totalPaid)}</p>
            <Link
              href="/dashboard/withdrawal"
              className="mt-4 block w-full border-2 border-white/20 px-3 py-2 text-center text-[10px] hover:border-white"
            >
              Tarik dana
            </Link>
          </Card>

          <Card>
            <p className="text-[10px] text-slate-400">Email</p>
            <p className="mt-1.5 truncate text-xs">{me.email}</p>
            <p className="mt-4 text-[10px] text-slate-400">Username</p>
            <p className="mt-1.5 text-xs">{me.username}</p>
          </Card>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[10px] text-slate-400">Donasi Terbaru</h2>
            {donations.length > 0 && (
              <Link href="/dashboard/donations" className="text-[10px] text-cyan-300 hover:text-white">
                Lihat semua →
              </Link>
            )}
          </div>

          {recent.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="Belum ada donasi masuk."
              description="Bagikan link halaman kamu supaya penggemar bisa mulai kirim dukungan."
            />
          ) : (
            <div className="flex flex-col gap-3">
              {recent.map((d) => (
                <div key={d.id} className="flex items-center justify-between gap-4 border-2 border-white/20 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs">{d.donorName}</p>
                    {d.message && <p className="mt-1 truncate text-[10px] text-slate-400">{d.message}</p>}
                  </div>
                  <p className="flex-shrink-0 text-xs text-cyan-300">{formatRupiah(d.amount)}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
