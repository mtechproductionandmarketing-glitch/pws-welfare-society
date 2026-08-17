import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { EventForm } from '../event-form';

export const dynamic = 'force-dynamic';

export default async function NewEventPage() {
  const supabase = await createClient();
  const { data: programs } = await supabase.from('programs').select('*').order('sort_order');

  return (
    <div>
      <AdminPageHeader title="New Event" description="Create a new Society event." />
      <EventForm programs={programs ?? []} />
    </div>
  );
}
