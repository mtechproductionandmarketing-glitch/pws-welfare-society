import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { getProgramBySlug, getEventsByProgramId } from '@/lib/data/public';
import { getPublicMediaUrl } from '@/lib/utils/media';
import { EmptyState } from '@/components/ui/empty-state';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) return {};
  return {
    title: program.title,
    description: program.summary || undefined,
    openGraph: { title: program.title, description: program.summary || undefined },
  };
}

export default async function ProgramDetailPage({ params }: Props) {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) notFound();

  const events = await getEventsByProgramId(program.id);
  const coverUrl = getPublicMediaUrl(program.cover_image_path);

  return (
    <article className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
      <p className="text-sm font-semibold uppercase tracking-wide text-pws-tertiary">
        What We Do
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold text-pws-primary sm:text-4xl">
        {program.title}
      </h1>
      {program.summary && (
        <p className="mt-4 text-lg text-pws-charcoal/75">{program.summary}</p>
      )}

      {coverUrl && (
        <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-sm bg-pws-offwhite">
          <Image src={coverUrl} alt={program.title} fill className="object-cover" />
        </div>
      )}

      {program.description && (
        <div className="prose prose-neutral mt-10 max-w-none whitespace-pre-line text-pws-charcoal/80">
          {program.description}
        </div>
      )}

      <div className="pws-divider my-12" />

      <h2 className="font-display text-xl font-semibold text-pws-primary">Related Events</h2>
      {events.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No events linked to this program yet" />
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {events.map((event) => (
            <li key={event.id}>
              <Link href={`/events/${event.slug}`} className="group block">
                <p className="text-xs font-medium uppercase tracking-wide text-pws-tertiary">
                  {format(new Date(event.start_at), 'MMMM d, yyyy')}
                </p>
                <h3 className="font-display text-lg font-semibold text-pws-charcoal group-hover:text-pws-primary">
                  {event.title}
                </h3>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
