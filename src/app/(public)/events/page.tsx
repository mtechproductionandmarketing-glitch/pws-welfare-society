import type { Metadata } from 'next';
import { getAllEvents } from '@/lib/data/public';
import { SectionHeading } from '@/components/public/section-heading';
import { EventsListClient } from './events-list-client';

export const metadata: Metadata = {
  title: 'Events',
  description: 'Upcoming and past events hosted by the PAF-IAST Welfare Society.',
};

export default async function EventsPage() {
  const events = await getAllEvents();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Events"
        title="Upcoming & Past Events"
        description="From fundraisers to mentorship mixers — see what's happening around the Society."
      />
      <div className="mt-10">
        <EventsListClient events={events} />
      </div>
    </div>
  );
}
