import Link from 'next/link';
import { format } from 'date-fns';
import { Images, CalendarDays, Newspaper, FileEdit, Inbox, Mail } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { EmptyState } from '@/components/ui/empty-state';
import {
  getDashboardStats,
  getRecentGalleryUploads,
  getUpcomingEventsAdmin,
  getRecentMessages,
} from '@/lib/data/admin';
import { getPublicMediaUrl } from '@/lib/utils/media';

export const dynamic = 'force-dynamic';

const statCards = [
  { key: 'totalGalleryImages', label: 'Gallery Images', icon: Images, href: '/admin/gallery' },
  { key: 'upcomingEventsCount', label: 'Upcoming Events', icon: CalendarDays, href: '/admin/events' },
  { key: 'publishedNewsCount', label: 'Published News', icon: Newspaper, href: '/admin/news' },
  { key: 'draftNewsCount', label: 'Draft News', icon: FileEdit, href: '/admin/news' },
  { key: 'unreadMessagesCount', label: 'Unread Messages', icon: Inbox, href: '/admin/messages' },
  { key: 'subscriberCount', label: 'Subscribers', icon: Mail, href: '/admin/subscribers' },
] as const;

export default async function DashboardPage() {
  const [stats, recentUploads, upcomingEvents, recentMessages] = await Promise.all([
    getDashboardStats(),
    getRecentGalleryUploads(),
    getUpcomingEventsAdmin(),
    getRecentMessages(),
  ]);

  return (
    <div>
      <AdminPageHeader title="Dashboard" description="An overview of Society activity." />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map((card) => (
          <Link
            key={card.key}
            href={card.href}
            className="rounded-sm border border-pws-charcoal/10 bg-white p-4 transition-shadow hover:shadow-sm"
          >
            <card.icon className="h-5 w-5 text-pws-secondary" />
            <p className="mt-3 font-display text-2xl font-semibold text-pws-primary">
              {stats[card.key]}
            </p>
            <p className="mt-0.5 text-xs text-pws-charcoal/60">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-sm border border-pws-charcoal/10 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-pws-primary">
            Latest Uploads
          </h2>
          {recentUploads.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No uploads yet" />
            </div>
          ) : (
            <ul className="mt-4 grid grid-cols-3 gap-2">
              {recentUploads.map((img) => {
                const url = getPublicMediaUrl(img.storage_path);
                return (
                  <li
                    key={img.id}
                    className="relative aspect-square overflow-hidden rounded-sm bg-pws-offwhite"
                  >
                    {url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={url} alt={img.alt_text} className="h-full w-full object-cover" />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-sm border border-pws-charcoal/10 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-pws-primary">
            Upcoming Events
          </h2>
          {upcomingEvents.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No upcoming events" />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {upcomingEvents.map((event) => (
                <li key={event.id} className="text-sm">
                  <p className="font-medium text-pws-charcoal">{event.title}</p>
                  <p className="text-xs text-pws-charcoal/60">
                    {format(new Date(event.start_at), 'MMM d, yyyy · h:mm a')}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-sm border border-pws-charcoal/10 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-pws-primary">
            Recent Messages
          </h2>
          {recentMessages.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No messages yet" />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentMessages.map((msg) => (
                <li key={msg.id} className="text-sm">
                  <p className="font-medium text-pws-charcoal">{msg.name}</p>
                  <p className="line-clamp-1 text-xs text-pws-charcoal/60">{msg.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
