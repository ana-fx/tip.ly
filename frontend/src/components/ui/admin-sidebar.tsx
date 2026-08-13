'use client';

import { LayoutDashboard, Users, Gift, Wallet } from 'lucide-react';
import { SidebarNav, type NavItem } from './sidebar-nav';

const NAV_ITEMS: NavItem[] = [
  { href: '/admin', label: 'Ringkasan', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/donations', label: 'Donasi', icon: Gift },
  { href: '/admin/withdrawals', label: 'Penarikan Dana', icon: Wallet },
];

interface AdminSidebarProps {
  logoutAction: () => Promise<void>;
}

export function AdminSidebar({ logoutAction }: AdminSidebarProps) {
  return <SidebarNav items={NAV_ITEMS} logoutAction={logoutAction} brandLabel="tip.ly admin" />;
}
