import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireSuperAdmin, AuthError } from '@/lib/auth/require-admin';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { AdminsManager } from './admins-manager';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  let currentAdminId: string;
  try {
    const { admin } = await requireSuperAdmin();
    currentAdminId = admin.id;
  } catch (err) {
    if (err instanceof AuthError) redirect('/admin/dashboard');
    throw err;
  }

  const supabase = await createClient();
  const { data: admins } = await supabase.from('admins').select('*').order('created_at');

  return (
    <div>
      <AdminPageHeader
        title="Admin Users"
        description="Invite, deactivate, and manage administrator accounts. Super Admin only."
      />
      <AdminsManager initialAdmins={admins ?? []} currentAdminId={currentAdminId} />
    </div>
  );
}
