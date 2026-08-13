'use client';

import { LayoutDashboard, Gift, Wallet, Settings } from 'lucide-react';
import { SidebarNav, type NavItem } from './sidebar-nav';

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
  { href: '/dashboard/donations', label: 'Donasi', icon: Gift },
  { href: '/dashboard/withdrawal', label: 'Penarikan Dana', icon: Wallet },
  { href: '/dashboard/settings', label: 'Pengaturan', icon: Settings },
];

interface DashboardSidebarProps {
  logoutAction: () => Promise<void>;
}

export function DashboardSidebar({ logoutAction }: DashboardSidebarProps) {
  return <SidebarNav items={NAV_ITEMS} logoutAction={logoutAction} />;
}
