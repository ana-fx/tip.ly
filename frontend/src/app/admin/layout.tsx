import { redirect } from 'next/navigation'
import { AdminSidebar } from '@/components/ui/admin-sidebar'
import { requireMe } from '@/lib/dashboard-data'
import { requireSessionToken } from '@/lib/session'
import { logout } from '@/lib/auth-actions'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const token = await requireSessionToken()
  const me = await requireMe(token)

  if (!me.isAdmin) {
    redirect('/dashboard')
  }

  return (
    <div className="flex min-h-screen flex-col bg-black md:flex-row">
      <AdminSidebar logoutAction={logout} />
      <div className="flex-1">{children}</div>
    </div>
  )
}
