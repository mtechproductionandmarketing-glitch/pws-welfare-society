import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { format } from 'date-fns';
import { Calendar, MapPin } from 'lucide-react';
import { getEventBySlug, getGalleryForEvent } from '@/lib/data/public';
import { getPublicMediaUrl } from '@/lib/utils/media';
import { cn } from '@/lib/utils/cn';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return {};
  return {
    title: event.title,
    description: event.description?.slice(0, 160),
  };
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const coverUrl = getPublicMediaUrl(event.cover_image_path);
  const gallery = event.status === 'past' ? await getGalleryForEvent(event.id) : [];

  return (
    <article className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
      <span
        className={cn(
          'inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
          event.status === 'upcoming' && 'bg-pws-secondary/15 text-pws-tertiary',
          event.status === 'past' && 'bg-pws-charcoal/10 text-pws-charcoal/60',
          event.status === 'cancelled' && 'bg-red-100 text-red-700'
        )}
      >
        {event.status}
      </span>
      <h1 className="font-display mt-3 text-3xl font-semibold text-pws-primary sm:text-4xl">
        {event.title}
      </h1>

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-pws-charcoal/75">
        <span className="flex items-center gap-1.5">
          <Calendar size={16} />
          {format(new Date(event.start_at), 'MMMM d, yyyy · h:mm a')}
          {event.end_at && ` – ${format(new Date(event.end_at), 'h:mm a')}`}
        </span>
        {event.location && (
          <span className="flex items-center gap-1.5">
            <MapPin size={16} /> {event.location}
          </span>
        )}
      </div>

      {coverUrl && (
        <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-sm bg-pws-offwhite">
          <Image src={coverUrl} alt={event.title} fill className="object-cover" priority />
        </div>
      )}

      {event.description && (
        <div className="prose prose-neutral mt-10 max-w-none whitespace-pre-line text-pws-charcoal/80">
          {event.description}
        </div>
      )}

      {gallery.length > 0 && (
        <>
          <div className="pws-divider my-12" />
          <h2 className="font-display text-xl font-semibold text-pws-primary">Event Gallery</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {gallery.map((image) => {
              const url = getPublicMediaUrl(image.storage_path);
              return (
                <div
                  key={image.id}
                  className="relative aspect-square overflow-hidden rounded-sm bg-pws-offwhite"
                >
                  {url && (
                    <Image
                      src={url}
                      alt={image.alt_text}
                      fill
                      sizes="(max-width: 640px) 50vw, 33vw"
                      className="object-cover"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </article>
  );
}
