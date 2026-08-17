import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { publicNavLinks } from '@/lib/utils/nav';
import { NewsletterForm } from './newsletter-form';
import { FacebookIcon, InstagramIcon, LinkedinIcon } from '@/components/ui/social-icons';

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-pws-primary text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <p className="font-display text-lg font-semibold">PAF-IAST Welfare Society</p>
            <p className="mt-2 text-sm text-white/75">
              Supporting the PAF-IAST student community through welfare, mentorship, and
              outreach.
            </p>
            <div className="mt-4 flex gap-3">
              <a
                href="#"
                aria-label="PWS on Facebook"
                className="rounded-sm p-1.5 text-white/80 hover:text-white"
              >
                <FacebookIcon size={18} />
              </a>
              <a
                href="#"
                aria-label="PWS on Instagram"
                className="rounded-sm p-1.5 text-white/80 hover:text-white"
              >
                <InstagramIcon size={18} />
              </a>
              <a
                href="#"
                aria-label="PWS on LinkedIn"
                className="rounded-sm p-1.5 text-white/80 hover:text-white"
              >
                <LinkedinIcon size={18} />
              </a>
            </div>
          </div>

          <nav aria-label="Footer">
            <p className="text-sm font-semibold uppercase tracking-wide text-white/60">
              Quick Links
            </p>
            <ul className="mt-3 space-y-2">
              {publicNavLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/85 hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-white/60">
              Contact
            </p>
            <ul className="mt-3 space-y-2 text-sm text-white/85">
              <li className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 shrink-0" />
                PAF-IAST, Mang, Haripur, KPK, Pakistan
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} className="shrink-0" />
                <a href="mailto:pws@paf-iast.edu.pk" className="hover:text-white">
                  pws@paf-iast.edu.pk
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} className="shrink-0" />
                <a href="tel:+920995000000" className="hover:text-white">
                  +92 (0995) 000-000
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-white/60">
              Newsletter
            </p>
            <p className="mt-3 text-sm text-white/85">
              Get occasional updates on events and Society news.
            </p>
            <div className="mt-3">
              <NewsletterForm />
            </div>
          </div>
        </div>

        <div className="pws-divider my-8 opacity-20" />

        <p className="text-center text-xs text-white/60">
          © {year} PAF-IAST Welfare Society. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
