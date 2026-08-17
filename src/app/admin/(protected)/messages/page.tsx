import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { MessagesInbox } from './messages-inbox';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const supabase = await createClient();
  const { data: messages } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div>
      <AdminPageHeader
        title="Messages"
        description="Submissions from the Contact, Volunteer, and Partner forms."
        actions={
          <Button href="/api/admin/messages/export" variant="outline" size="sm">
            <Download size={16} /> Export CSV
          </Button>
        }
      />
      <MessagesInbox initialMessages={messages ?? []} />
    </div>
  );
}
