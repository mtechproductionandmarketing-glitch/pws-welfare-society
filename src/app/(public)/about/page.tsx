import type { Metadata } from 'next';
import { Target, Eye, BookOpen } from 'lucide-react';
import { SectionHeading } from '@/components/public/section-heading';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about the mission, vision, and history of the PAF-IAST Welfare Society (PWS).',
};

const pillars = [
  {
    icon: Target,
    title: 'Our Mission',
    body: 'To ensure every PAF-IAST student has access to the financial, academic, and social support they need to thrive — organized and delivered by the student community itself.',
  },
  {
    icon: Eye,
    title: 'Our Vision',
    body: 'A campus where no student faces hardship alone, and where giving back becomes part of the PAF-IAST culture for every graduating class.',
  },
  {
    icon: BookOpen,
    title: 'Our History',
    body: '[DEMO CONTENT] Founded by a small group of students responding to informal requests for help, PWS has since grown into a structured society with dedicated welfare, mentorship, and outreach programs.',
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Who We Are"
        title="About PAF-IAST Welfare Society"
        description="PWS is a student-run organization dedicated to the welfare of the PAF-IAST community, through direct support, mentorship, and outreach."
      />

      <div className="mt-14 grid gap-10 sm:grid-cols-3">
        {pillars.map((pillar) => (
          <div key={pillar.title}>
            <pillar.icon className="h-7 w-7 text-pws-secondary" strokeWidth={1.5} />
            <h3 className="font-display mt-3 text-lg font-semibold text-pws-primary">
              {pillar.title}
            </h3>
            <p className="mt-2 text-sm text-pws-charcoal/75">{pillar.body}</p>
          </div>
        ))}
      </div>

      <div className="pws-divider my-14" />

      <div className="prose prose-neutral max-w-none">
        <h2 className="font-display text-2xl font-semibold text-pws-primary">
          Society Introduction
        </h2>
        <p className="mt-4 text-pws-charcoal/80">
          [DEMO CONTENT] The PAF-IAST Welfare Society (PWS) operates under the guidance of
          student office-bearers elected each academic year. Every rupee raised through
          membership drives, fundraisers, and partnerships goes directly back into student
          welfare — from emergency financial assistance to mentorship programs pairing new
          students with experienced peers.
        </p>
        <p className="mt-4 text-pws-charcoal/80">
          Replace this placeholder copy with the Society&apos;s official history and
          introduction through the admin portal&apos;s content management tools once real
          content is available.
        </p>
      </div>
    </div>
  );
}
