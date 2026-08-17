'use client';

import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Mail, Search } from 'lucide-react';
import type { NewsletterSubscriber } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';

export function SubscribersTable({ initialSubscribers }: { initialSubscribers: NewsletterSubscriber[] }) {
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return subscribers;
    const q = query.toLowerCase();
    return subscribers.filter((s) => s.email.toLowerCase().includes(q));
  }, [subscribers, query]);

  async function toggleActive(sub: NewsletterSubscriber) {
    const res = await fetch(`/api/admin/subscribers/${sub.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !sub.is_active }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Unable to update subscriber.');
      return;
    }
    setSubscribers((prev) => prev.map((s) => (s.id === sub.id ? data.subscriber : s)));
    toast.success(sub.is_active ? 'Unsubscribed.' : 'Resubscribed.');
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/subscribers/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      toast.error('Unable to remove subscriber.');
      return;
    }
    setSubscribers((prev) => prev.filter((s) => s.id !== id));
    toast.success('Subscriber removed.');
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-2 rounded-sm border border-pws-charcoal/20 bg-white px-3 py-2 sm:max-w-xs">
        <Search size={16} className="text-pws-charcoal/40" />
        <input
          type="search"
          placeholder="Search by email…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full text-sm outline-none"
          aria-label="Search subscribers"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Mail} title={query ? 'No matching subscribers' : 'No subscribers yet'} />
      ) : (
        <div className="overflow-x-auto rounded-sm border border-pws-charcoal/10 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-pws-charcoal/10 text-left text-xs uppercase tracking-wide text-pws-charcoal/50">
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Subscribed</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sub) => (
                <tr key={sub.id} className="border-b border-pws-charcoal/5 last:border-0">
                  <td className="px-4 py-3 text-pws-charcoal">{sub.email}</td>
                  <td className="px-4 py-3">
                    <Badge tone={sub.is_active ? 'success' : 'neutral'}>
                      {sub.is_active ? 'Active' : 'Unsubscribed'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-pws-charcoal/70">
                    {format(new Date(sub.subscribed_at), 'MMM d, yyyy')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(sub)}
                        className="text-xs font-medium text-pws-tertiary hover:underline"
                      >
                        {sub.is_active ? 'Unsubscribe' : 'Resubscribe'}
                      </button>
                      <ConfirmDialog
                        trigger={
                          <button type="button" className="text-xs font-medium text-red-600 hover:underline">
                            Remove
                          </button>
                        }
                        title="Remove this subscriber?"
                        description="This will permanently delete their record from the mailing list."
                        confirmLabel="Remove"
                        onConfirm={() => handleDelete(sub.id)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
