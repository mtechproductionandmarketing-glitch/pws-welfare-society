import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireSuperAdmin, AuthError } from '@/lib/auth/require-admin';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { ScrollText } from 'lucide-react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

const ACTION_TONES: Record<string, 'success' | 'warning' | 'danger' | 'neutral'> = {
  CREATE: 'success',
  UPDATE: 'warning',
  DELETE: 'danger',
};

function toneForAction(action: string) {
  const prefix = action.split('_')[0];
  return ACTION_TONES[prefix] ?? 'neutral';
}

export default async function AuditLogPage() {
  try {
    await requireSuperAdmin();
  } catch (err) {
    if (err instanceof AuthError) redirect('/admin/dashboard');
    throw err;
  }

  const supabase = await createClient();
  const [{ data: entries }, { data: admins }] = await Promise.all([
    supabase.from('audit_log').select('*').order('created_at', { ascending: false }).limit(200),
    supabase.from('admins').select('id, full_name, email'),
  ]);

  const adminById = new Map((admins ?? []).map((a) => [a.id, a]));

  return (
    <div>
      <AdminPageHeader
        title="Audit Log"
        description="Every admin write action is recorded automatically. Read-only — entries cannot be edited or deleted except by a Super Admin at the database level."
      />

      {!entries || entries.length === 0 ? (
        <EmptyState icon={ScrollText} title="No activity recorded yet" />
      ) : (
        <div className="overflow-x-auto rounded-sm border border-pws-charcoal/10 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-pws-charcoal/10 text-left text-xs uppercase tracking-wide text-pws-charcoal/50">
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Table</th>
                <th className="px-4 py-3 font-medium">Admin</th>
                <th className="px-4 py-3 font-medium">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => {
                const acting = entry.admin_id ? adminById.get(entry.admin_id) : null;
                return (
                  <tr key={entry.id} className="border-b border-pws-charcoal/5 last:border-0">
                    <td className="px-4 py-3">
                      <Badge tone={toneForAction(entry.action)}>{entry.action.replace(/_/g, ' ')}</Badge>
                    </td>
                    <td className="px-4 py-3 text-pws-charcoal/70">{entry.table_name}</td>
                    <td className="px-4 py-3 text-pws-charcoal/70">
                      {acting ? acting.full_name : entry.admin_id ? 'Unknown admin' : 'System'}
                    </td>
                    <td className="px-4 py-3 text-pws-charcoal/70">
                      {format(new Date(entry.created_at), 'MMM d, yyyy · h:mm:ss a')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
