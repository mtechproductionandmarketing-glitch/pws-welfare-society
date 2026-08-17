import type { Metadata } from 'next';
import { SectionHeading } from '@/components/public/section-heading';
import { GetInvolvedForm } from './get-involved-form';

export const metadata: Metadata = {
  title: 'Get Involved',
  description: 'Join, volunteer, or partner with the PAF-IAST Welfare Society.',
};

export default function GetInvolvedPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Get Involved"
        title="Join, Volunteer, or Partner"
        description="Tell us how you'd like to get involved and a Society office-bearer will follow up."
      />
      <div className="mt-12">
        <GetInvolvedForm />
      </div>
    </div>
  );
}
