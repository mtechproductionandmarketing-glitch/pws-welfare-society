import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { SectionHeading } from '@/components/public/section-heading';
import { EmptyState } from '@/components/ui/empty-state';
import { getPublishedPrograms } from '@/lib/data/public';

export const metadata: Metadata = {
  title: 'Programs',
  description: 'Explore the welfare, mentorship, and outreach programs run by PWS.',
};

export default async function ProgramsPage() {
  const programs = await getPublishedPrograms();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="What We Do"
        title="Our Programs"
        description="Every program below is run and staffed by PAF-IAST students."
      />

      {programs.length === 0 ? (
        <div className="mt-10">
          <EmptyState icon={Sparkles} title="Programs coming soon" />
        </div>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((program) => (
            <Link
              key={program.id}
              href={`/programs/${program.slug}`}
              className="group block rounded-sm border border-pws-charcoal/10 bg-white p-6 transition-shadow hover:shadow-md"
            >
              <Sparkles className="h-6 w-6 text-pws-secondary" strokeWidth={1.5} />
              <h3 className="font-display mt-4 text-lg font-semibold text-pws-primary">
                {program.title}
              </h3>
              {program.summary && (
                <p className="mt-2 text-sm text-pws-charcoal/70">{program.summary}</p>
              )}
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-pws-tertiary opacity-0 transition-opacity group-hover:opacity-100">
                Learn more <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
