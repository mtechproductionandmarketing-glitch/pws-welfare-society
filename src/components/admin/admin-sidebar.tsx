'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { adminNavItems } from '@/lib/utils/admin-nav';
import { logoutAction } from '@/lib/auth/actions';
import { cn } from '@/lib/utils/cn';
import type { Admin } from '@/types/database';

export function AdminSidebar({ admin }: { admin: Admin }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = adminNavItems.filter((item) => item.roles.includes(admin.role));

  const nav = (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Admin">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + '/');
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'bg-pws-primary text-white'
                : 'text-pws-charcoal/75 hover:bg-pws-offwhite hover:text-pws-primary'
            )}
            aria-current={active ? 'page' : undefined}
          >
            <item.icon size={18} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-pws-charcoal/10 bg-white px-4 py-3 lg:hidden">
        <p className="font-display text-sm font-semibold text-pws-primary">PWS Admin</p>
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="p-2 text-pws-charcoal"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {mobileOpen && (
        <div className="border-b border-pws-charcoal/10 bg-white lg:hidden">{nav}</div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-pws-charcoal/10 bg-white lg:flex">
        <div className="px-4 py-5">
          <p className="font-display text-base font-semibold text-pws-primary">PWS Admin</p>
          <p className="mt-0.5 text-xs text-pws-charcoal/50">{admin.full_name}</p>
          <p className="text-xs capitalize text-pws-tertiary">{admin.role.replace('_', ' ')}</p>
        </div>
        {nav}
        <form action={logoutAction} className="border-t border-pws-charcoal/10 p-3">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium text-pws-charcoal/75 hover:bg-pws-offwhite hover:text-red-600"
          >
            <LogOut size={18} /> Sign Out
          </button>
        </form>
      </aside>
    </>
  );
}
