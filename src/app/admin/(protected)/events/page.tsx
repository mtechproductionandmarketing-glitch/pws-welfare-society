import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Plus, CalendarDays } from 'lucide-react';
import { EventsTable } from './events-table';

export const dynamic = 'force-dynamic';

export default async function AdminEventsPage() {
  const supabase = await createClient();
  const { data: events } = await supabase.from('events').select('*').order('start_at', { ascending: false });

  return (
    <div>
      <AdminPageHeader
        title="Events"
        description="Create and manage Society events."
        actions={
          <Button href="/admin/events/new" size="sm">
            <Plus size={16} /> New Event
          </Button>
        }
      />
      {!events || events.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No events yet" description="Create your first event to get started." />
      ) : (
        <EventsTable events={events} />
      )}
    </div>
  );
}
