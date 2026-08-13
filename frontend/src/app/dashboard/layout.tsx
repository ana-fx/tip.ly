import { redirect } from 'next/navigation'
import { DashboardSidebar } from '@/components/ui/dashboard-sidebar'
import { requireMe } from '@/lib/dashboard-data'
import { requireSessionToken } from '@/lib/session'
import { logout } from '@/lib/auth-actions'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const token = await requireSessionToken()
  const me = await requireMe(token)

  // Admin accounts exist purely for platform administration — they don't
  // receive donations or have a public page, so the creator dashboard
  // (balance, withdrawal, donation history) doesn't apply to them.
  if (me.isAdmin) {
    redirect('/admin')
  }

  return (
    <div className="flex min-h-screen flex-col bg-black md:flex-row">
      <DashboardSidebar logoutAction={logout} />
      <div className="flex-1">{children}</div>
    </div>
  )
}
