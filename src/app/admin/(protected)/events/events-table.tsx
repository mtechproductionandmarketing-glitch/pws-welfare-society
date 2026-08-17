'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Pencil, Trash2 } from 'lucide-react';
import type { Event } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';

export function EventsTable({ events }: { events: Event[] }) {
  const router = useRouter();
  const [items, setItems] = useState(events);

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/events/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      toast.error('Unable to delete event.');
      return;
    }
    setItems((prev) => prev.filter((e) => e.id !== id));
    toast.success('Event deleted.');
    router.refresh();
  }

  return (
    <div className="overflow-x-auto rounded-sm border border-pws-charcoal/10 bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-pws-charcoal/10 text-left text-xs uppercase tracking-wide text-pws-charcoal/50">
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((event) => (
            <tr key={event.id} className="border-b border-pws-charcoal/5 last:border-0">
              <td className="px-4 py-3 font-medium text-pws-charcoal">{event.title}</td>
              <td className="px-4 py-3 text-pws-charcoal/70">
                {format(new Date(event.start_at), 'MMM d, yyyy · h:mm a')}
              </td>
              <td className="px-4 py-3">
                <Badge
                  tone={
                    event.status === 'upcoming' ? 'success' : event.status === 'cancelled' ? 'danger' : 'neutral'
                  }
                >
                  {event.status}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => router.push(`/admin/events/${event.id}`)}
                    aria-label={`Edit ${event.title}`}
                    className="rounded-sm p-1.5 text-pws-charcoal/50 hover:bg-pws-offwhite hover:text-pws-primary"
                  >
                    <Pencil size={16} />
                  </button>
                  <ConfirmDialog
                    trigger={
                      <button
                        type="button"
                        aria-label={`Delete ${event.title}`}
                        className="rounded-sm p-1.5 text-pws-charcoal/50 hover:bg-pws-offwhite hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    }
                    title={`Delete "${event.title}"?`}
                    description="This will permanently remove the event and its details."
                    confirmLabel="Delete"
                    onConfirm={() => handleDelete(event.id)}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
