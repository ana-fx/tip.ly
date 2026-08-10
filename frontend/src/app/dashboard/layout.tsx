import { DashboardSidebar } from '@/components/ui/dashboard-sidebar'
import { logout } from './actions'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-black md:flex-row">
      <DashboardSidebar logoutAction={logout} />
      <div className="flex-1">{children}</div>
    </div>
  )
}
