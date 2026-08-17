'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Calendar, MapPin } from 'lucide-react';
import type { Event, EventStatus } from '@/types/database';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils/cn';

const filters: { value: EventStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function EventsListClient({ events }: { events: Event[] }) {
  const [status, setStatus] = useState<EventStatus | 'all'>('all');

  const filtered = useMemo(
    () => (status === 'all' ? events : events.filter((e) => e.status === status)),
    [events, status]
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter events by status">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setStatus(f.value)}
            aria-pressed={status === f.value}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
              status === f.value
                ? 'border-pws-primary bg-pws-primary text-white'
                : 'border-pws-charcoal/20 text-pws-charcoal/70 hover:border-pws-primary'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon={Calendar} title="No events match this filter" />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => (
            <Link
              key={event.id}
              href={`/events/${event.slug}`}
              className="group block rounded-sm border border-pws-charcoal/10 bg-white p-6 transition-shadow hover:shadow-md"
            >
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
              <h3 className="font-display mt-3 text-lg font-semibold text-pws-primary">
                {event.title}
              </h3>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-pws-charcoal/70">
                <Calendar size={14} /> {format(new Date(event.start_at), 'MMMM d, yyyy · h:mm a')}
              </p>
              {event.location && (
                <p className="mt-1 flex items-center gap-1.5 text-sm text-pws-charcoal/70">
                  <MapPin size={14} /> {event.location}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
