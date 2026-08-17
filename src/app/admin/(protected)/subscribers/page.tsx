import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { SubscribersTable } from './subscribers-table';

export const dynamic = 'force-dynamic';

export default async function AdminSubscribersPage() {
  const supabase = await createClient();
  const { data: subscribers } = await supabase
    .from('newsletter_subscribers')
    .select('*')
    .order('subscribed_at', { ascending: false });

  return (
    <div>
      <AdminPageHeader
        title="Newsletter Subscribers"
        description="View, search, and manage the mailing list."
        actions={
          <Button href="/api/admin/subscribers/export" variant="outline" size="sm">
            <Download size={16} /> Export CSV
          </Button>
        }
      />
      <SubscribersTable initialSubscribers={subscribers ?? []} />
    </div>
  );
}
