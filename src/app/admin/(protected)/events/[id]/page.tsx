import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { EventForm } from '../event-form';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export default async function EditEventPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: event }, { data: programs }] = await Promise.all([
    supabase.from('events').select('*').eq('id', id).maybeSingle(),
    supabase.from('programs').select('*').order('sort_order'),
  ]);

  if (!event) notFound();

  return (
    <div>
      <AdminPageHeader title="Edit Event" description={event.title} />
      <EventForm event={event} programs={programs ?? []} />
    </div>
  );
}
