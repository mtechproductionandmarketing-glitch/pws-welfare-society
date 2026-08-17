'use client';

import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Inbox, Mail, MailOpen, Archive, Trash2 } from 'lucide-react';
import type { ContactMessage, MessageFormType, MessageStatus } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { cn } from '@/lib/utils/cn';

const statusFilters: { value: MessageStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
  { value: 'archived', label: 'Archived' },
];

const typeLabels: Record<MessageFormType, string> = {
  contact: 'Contact',
  volunteer: 'Volunteer',
  partner: 'Partner',
};

export function MessagesInbox({ initialMessages }: { initialMessages: ContactMessage[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [statusFilter, setStatusFilter] = useState<MessageStatus | 'all'>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);

  const filtered = useMemo(
    () => (statusFilter === 'all' ? messages : messages.filter((m) => m.status === statusFilter)),
    [messages, statusFilter]
  );

  async function updateStatus(id: string, status: MessageStatus) {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Unable to update message.');
      return;
    }
    setMessages((prev) => prev.map((m) => (m.id === id ? data.message : m)));
    if (selected?.id === id) setSelected(data.message);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      toast.error('Unable to delete message.');
      return;
    }
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (selected?.id === id) setSelected(null);
    toast.success('Message deleted.');
  }

  function openMessage(message: ContactMessage) {
    setSelected(message);
    if (message.status === 'unread') updateStatus(message.id, 'read');
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setStatusFilter(f.value)}
              aria-pressed={statusFilter === f.value}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium',
                statusFilter === f.value
                  ? 'border-pws-primary bg-pws-primary text-white'
                  : 'border-pws-charcoal/20 text-pws-charcoal/70'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Inbox} title="No messages" />
        ) : (
          <ul className="divide-y divide-pws-charcoal/10 overflow-hidden rounded-sm border border-pws-charcoal/10 bg-white">
            {filtered.map((message) => (
              <li key={message.id}>
                <button
                  type="button"
                  onClick={() => openMessage(message)}
                  className={cn(
                    'block w-full px-4 py-3 text-left hover:bg-pws-offwhite',
                    selected?.id === message.id && 'bg-pws-offwhite',
                    message.status === 'unread' && 'font-semibold'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-pws-charcoal">{message.name}</span>
                    <Badge tone="neutral">{typeLabels[message.form_type]}</Badge>
                  </div>
                  <p className="truncate text-xs text-pws-charcoal/60">{message.message}</p>
                  <p className="mt-0.5 text-xs text-pws-charcoal/40">
                    {format(new Date(message.created_at), 'MMM d, yyyy · h:mm a')}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="lg:col-span-3">
        {selected ? (
          <div className="rounded-sm border border-pws-charcoal/10 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-pws-primary">{selected.name}</h2>
                <a href={`mailto:${selected.email}`} className="text-sm text-pws-tertiary hover:underline">
                  {selected.email}
                </a>
                {selected.phone && <p className="text-sm text-pws-charcoal/60">{selected.phone}</p>}
                {selected.department_batch && (
                  <p className="text-sm text-pws-charcoal/60">{selected.department_batch}</p>
                )}
              </div>
              <Badge tone="neutral">{typeLabels[selected.form_type]}</Badge>
            </div>

            {selected.subject && (
              <p className="mt-4 font-medium text-pws-charcoal">{selected.subject}</p>
            )}
            <p className="mt-2 whitespace-pre-line text-sm text-pws-charcoal/80">{selected.message}</p>
            <p className="mt-4 text-xs text-pws-charcoal/40">
              Received {format(new Date(selected.created_at), 'MMMM d, yyyy · h:mm a')}
            </p>

            <div className="mt-6 flex flex-wrap gap-2 border-t border-pws-charcoal/10 pt-4">
              {selected.status !== 'unread' && (
                <ActionButton onClick={() => updateStatus(selected.id, 'unread')} icon={Mail}>
                  Mark unread
                </ActionButton>
              )}
              {selected.status !== 'read' && (
                <ActionButton onClick={() => updateStatus(selected.id, 'read')} icon={MailOpen}>
                  Mark read
                </ActionButton>
              )}
              {selected.status !== 'archived' && (
                <ActionButton onClick={() => updateStatus(selected.id, 'archived')} icon={Archive}>
                  Archive
                </ActionButton>
              )}
              <ConfirmDialog
                trigger={
                  <ActionButton icon={Trash2} danger>
                    Delete
                  </ActionButton>
                }
                title="Delete this message?"
                description="This will permanently remove the message."
                confirmLabel="Delete"
                onConfirm={() => handleDelete(selected.id)}
              />
            </div>
          </div>
        ) : (
          <EmptyState icon={Mail} title="Select a message to read it" />
        )}
      </div>
    </div>
  );
}

function ActionButton({
  children,
  onClick,
  icon: Icon,
  danger,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  icon: React.ComponentType<{ size?: number }>;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium',
        danger
          ? 'border-red-200 text-red-600 hover:bg-red-50'
          : 'border-pws-charcoal/20 text-pws-charcoal/70 hover:bg-pws-offwhite'
      )}
    >
      <Icon size={14} /> {children}
    </button>
  );
}
