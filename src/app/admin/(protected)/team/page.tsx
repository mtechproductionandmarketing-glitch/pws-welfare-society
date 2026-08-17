import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { TeamManager } from './team-manager';

export const dynamic = 'force-dynamic';

export default async function AdminTeamPage() {
  const supabase = await createClient();
  const { data: members } = await supabase.from('team_members').select('*').order('sort_order');

  return (
    <div>
      <AdminPageHeader title="Team" description="Manage office-bearers and committee members shown publicly." />
      <TeamManager initialMembers={members ?? []} />
    </div>
  );
}
