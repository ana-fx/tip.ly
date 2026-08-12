'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, LayoutDashboard, Gift, Wallet, Settings, LogOut, type LucideIcon } from 'lucide-react';
import { pixelFont } from '@/lib/fonts';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
  { href: '/dashboard/donations', label: 'Donasi', icon: Gift },
  { href: '/dashboard/withdrawal', label: 'Penarikan Dana', icon: Wallet },
  { href: '/dashboard/settings', label: 'Pengaturan', icon: Settings },
];

type Variant = 'desktop' | 'mobile';

interface DashboardSidebarProps {
  logoutAction: () => Promise<void>;
}

export function DashboardSidebar({ logoutAction }: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden md:flex md:w-56 md:flex-col md:justify-between md:border-r md:border-white/10 md:bg-black md:px-4 md:py-6 ${pixelFont.className}`}
      >
        <div>
          <Link href="/" className="mb-8 flex items-center gap-2 px-2 text-white">
            <Heart className="h-4 w-4 text-cyan-300" />
            <span className="text-xs font-bold">tip.ly</span>
          </Link>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.href} {...item} active={pathname === item.href} variant="desktop" />
            ))}
          </nav>
        </div>

        <LogoutButton action={logoutAction} variant="desktop" />
      </aside>

      {/* Mobile top nav */}
      <nav
        className={`flex gap-1 overflow-x-auto border-b border-white/10 bg-black px-3 py-2.5 md:hidden ${pixelFont.className}`}
      >
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} {...item} active={pathname === item.href} variant="mobile" />
        ))}
        <LogoutButton action={logoutAction} variant="mobile" />
      </nav>
    </>
  );
}

interface NavLinkProps {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  variant: Variant;
}

function NavLink({ href, label, icon: Icon, active, variant }: NavLinkProps) {
  const isDesktop = variant === 'desktop';
  const base = isDesktop
    ? 'flex items-center gap-2.5 border-2 px-3 py-2.5 text-[10px] transition-colors'
    : 'flex flex-shrink-0 items-center gap-1.5 border-2 px-2.5 py-1.5 text-[9px] whitespace-nowrap';
  const state = active
    ? 'border-white bg-white text-black'
    : isDesktop
      ? 'border-transparent text-slate-300 hover:border-white/20 hover:text-white'
      : 'border-white/20 text-slate-300';

  return (
    <Link href={href} className={`${base} ${state}`}>
      <Icon className={isDesktop ? 'h-3.5 w-3.5' : 'h-3 w-3'} />
      {label}
    </Link>
  );
}

function LogoutButton({ action, variant }: { action: () => Promise<void>; variant: Variant }) {
  const isDesktop = variant === 'desktop';

  return (
    <form action={action} className={isDesktop ? undefined : 'flex-shrink-0'}>
      <button
        type="submit"
        className={
          isDesktop
            ? 'flex w-full items-center gap-2.5 border-2 border-white/20 px-3 py-2.5 text-[10px] text-slate-300 hover:border-white hover:text-white'
            : 'flex items-center gap-1.5 border-2 border-white/20 px-2.5 py-1.5 text-[9px] whitespace-nowrap text-slate-300'
        }
      >
        <LogOut className={isDesktop ? 'h-3.5 w-3.5' : 'h-3 w-3'} />
        Keluar
      </button>
    </form>
  );
}
