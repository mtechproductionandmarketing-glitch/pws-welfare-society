'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { publicNavLinks } from '@/lib/utils/nav';
import { cn } from '@/lib/utils/cn';

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-pws-charcoal/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="font-display text-lg font-semibold tracking-tight text-pws-primary"
          onClick={() => setOpen(false)}
        >
          PAF-IAST Welfare Society
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {publicNavLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + '/');
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-sm px-3 py-2 text-sm font-medium transition-colors',
                  active ? 'text-pws-primary' : 'text-pws-charcoal/70 hover:text-pws-primary'
                )}
                aria-current={active ? 'page' : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block">
          <Link
            href="/get-involved"
            className="rounded-sm bg-pws-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#004d00]"
          >
            Get Involved
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-sm p-2 text-pws-charcoal lg:hidden"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-pws-charcoal/10 bg-white lg:hidden" aria-label="Mobile">
          <ul className="mx-auto max-w-6xl space-y-1 px-4 py-3">
            {publicNavLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-sm px-3 py-2.5 text-sm font-medium text-pws-charcoal hover:bg-pws-offwhite"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
