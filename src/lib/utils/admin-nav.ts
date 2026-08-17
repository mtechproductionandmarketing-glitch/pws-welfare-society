import type { AdminRole } from '@/types/database';
import {
  LayoutDashboard,
  Images,
  CalendarDays,
  Newspaper,
  Users,
  Inbox,
  Mail,
  ShieldCheck,
  ScrollText,
  Settings,
} from 'lucide-react';

export interface AdminNavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: AdminRole[]; // which roles see this item
}

export const adminNavItems: AdminNavItem[] = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'editor'] },
  { href: '/admin/gallery', label: 'Gallery', icon: Images, roles: ['super_admin', 'editor'] },
  { href: '/admin/events', label: 'Events', icon: CalendarDays, roles: ['super_admin', 'editor'] },
  { href: '/admin/news', label: 'News', icon: Newspaper, roles: ['super_admin', 'editor'] },
  { href: '/admin/team', label: 'Team', icon: Users, roles: ['super_admin', 'editor'] },
  { href: '/admin/messages', label: 'Messages', icon: Inbox, roles: ['super_admin', 'editor'] },
  { href: '/admin/subscribers', label: 'Subscribers', icon: Mail, roles: ['super_admin', 'editor'] },
  { href: '/admin/admins', label: 'Admin Users', icon: ShieldCheck, roles: ['super_admin'] },
  { href: '/admin/audit-log', label: 'Audit Log', icon: ScrollText, roles: ['super_admin'] },
  { href: '/admin/settings', label: 'Settings', icon: Settings, roles: ['super_admin'] },
];
