'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, LayoutDashboard, Gift, Wallet, Settings, LogOut } from 'lucide-react';
import { pixelFont } from '@/lib/fonts';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
  { href: '/dashboard/donasi', label: 'Donasi', icon: Gift },
  { href: '/dashboard/penarikan', label: 'Penarikan Dana', icon: Wallet },
  { href: '/dashboard/pengaturan', label: 'Pengaturan', icon: Settings },
];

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
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 border-2 px-3 py-2.5 text-[10px] transition-colors ${
                    active
                      ? 'border-white bg-white text-black'
                      : 'border-transparent text-slate-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 border-2 border-white/20 px-3 py-2.5 text-[10px] text-slate-300 hover:border-white hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </form>
      </aside>

      {/* Mobile top nav */}
      <nav
        className={`flex gap-1 overflow-x-auto border-b border-white/10 bg-black px-3 py-2.5 md:hidden ${pixelFont.className}`}
      >
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-shrink-0 items-center gap-1.5 border-2 px-2.5 py-1.5 text-[9px] whitespace-nowrap ${
                active ? 'border-white bg-white text-black' : 'border-white/20 text-slate-300'
              }`}
            >
              <Icon className="h-3 w-3" />
              {item.label}
            </Link>
          );
        })}
        <form action={logoutAction} className="flex-shrink-0">
          <button
            type="submit"
            className="flex items-center gap-1.5 border-2 border-white/20 px-2.5 py-1.5 text-[9px] whitespace-nowrap text-slate-300"
          >
            <LogOut className="h-3 w-3" />
            Keluar
          </button>
        </form>
      </nav>
    </>
  );
}
