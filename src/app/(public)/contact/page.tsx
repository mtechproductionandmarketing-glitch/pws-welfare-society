import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { SectionHeading } from '@/components/public/section-heading';
import { ContactForm } from './contact-form';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with the PAF-IAST Welfare Society.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="Contact" title="Get in Touch" />

      <div className="mt-12 grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ContactForm />
        </div>

        <div className="lg:col-span-2">
          <div className="space-y-6 rounded-sm bg-pws-offwhite p-6">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-pws-primary" />
              <div>
                <p className="font-medium text-pws-charcoal">Address</p>
                <p className="text-sm text-pws-charcoal/70">
                  PAF-IAST, Mang, Haripur, Khyber Pakhtunkhwa, Pakistan
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-pws-primary" />
              <div>
                <p className="font-medium text-pws-charcoal">Email</p>
                <a href="mailto:pws@paf-iast.edu.pk" className="text-sm text-pws-tertiary hover:underline">
                  pws@paf-iast.edu.pk
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-pws-primary" />
              <div>
                <p className="font-medium text-pws-charcoal">Phone</p>
                <a href="tel:+920995000000" className="text-sm text-pws-tertiary hover:underline">
                  +92 (0995) 000-000
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
