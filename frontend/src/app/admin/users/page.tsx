import type { Metadata } from 'next'
import { Users as UsersIcon } from 'lucide-react'
import { getAdminUsers } from '@/lib/admin-data'
import { requireSessionToken } from '@/lib/session'
import { formatDate } from '@/lib/format'
import { EmptyState } from '@/components/ui/empty-state'
import { PageShell } from '@/components/ui/page-shell'
import { SuspendButton } from './suspend-button'

export const metadata: Metadata = {
  title: 'Admin — Users — tip.ly',
  description: 'Kelola semua creator terdaftar di tip.ly.',
}

export default async function AdminUsersPage() {
  const token = await requireSessionToken()
  const users = await getAdminUsers(token)

  return (
    <PageShell title={`Users (${users.length})`}>
      {users.length === 0 ? (
        <EmptyState icon={UsersIcon} title="Belum ada user terdaftar." description="Creator yang mendaftar akan muncul di sini." />
      ) : (
        <div className="flex flex-col gap-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-col gap-3 border-2 border-white/20 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs">{u.username}</p>
                  {u.isAdmin && <span className="border border-cyan-300 px-1.5 py-0.5 text-[8px] text-cyan-300">ADMIN</span>}
                  {u.suspended && <span className="border border-red-400 px-1.5 py-0.5 text-[8px] text-red-400">SUSPENDED</span>}
                </div>
                <p className="mt-1 truncate text-[10px] text-slate-400">
                  {u.displayName} — {u.email}
                </p>
                <p className="mt-1 text-[9px] text-slate-500">Bergabung {formatDate(u.createdAt)}</p>
              </div>

              {!u.isAdmin && (
                <div className="flex-shrink-0">
                  <SuspendButton userId={u.id} suspended={u.suspended} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </PageShell>
  )
}
