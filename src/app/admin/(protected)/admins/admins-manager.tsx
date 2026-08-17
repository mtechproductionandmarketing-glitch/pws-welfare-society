'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus, ShieldCheck } from 'lucide-react';
import type { Admin } from '@/types/database';
import { inviteAdminSchema, type InviteAdminValues } from '@/lib/validation/schemas';
import { TextField, SelectField } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';

export function AdminsManager({
  initialAdmins,
  currentAdminId,
}: {
  initialAdmins: Admin[];
  currentAdminId: string;
}) {
  const [admins, setAdmins] = useState(initialAdmins);
  const [showInvite, setShowInvite] = useState(false);

  async function updateAdmin(id: string, patch: { role?: 'super_admin' | 'editor'; is_active?: boolean }) {
    const res = await fetch(`/api/admin/admins/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Unable to update admin.');
      return;
    }
    setAdmins((prev) => prev.map((a) => (a.id === id ? data.admin : a)));
    toast.success('Admin updated.');
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => setShowInvite((s) => !s)}>
          <UserPlus size={16} /> Invite Admin
        </Button>
      </div>

      {showInvite && (
        <div className="mb-6 rounded-sm border border-pws-charcoal/10 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-pws-primary">Invite New Admin</h2>
          <InviteForm
            onInvited={(admin) => {
              setAdmins((prev) => [...prev, admin]);
              setShowInvite(false);
            }}
          />
        </div>
      )}

      <div className="overflow-x-auto rounded-sm border border-pws-charcoal/10 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-pws-charcoal/10 text-left text-xs uppercase tracking-wide text-pws-charcoal/50">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((admin) => {
              const isSelf = admin.id === currentAdminId;
              return (
                <tr key={admin.id} className="border-b border-pws-charcoal/5 last:border-0">
                  <td className="px-4 py-3 font-medium text-pws-charcoal">
                    {admin.full_name} {isSelf && <span className="text-xs text-pws-charcoal/40">(you)</span>}
                  </td>
                  <td className="px-4 py-3 text-pws-charcoal/70">{admin.email}</td>
                  <td className="px-4 py-3">
                    <Badge tone={admin.role === 'super_admin' ? 'success' : 'neutral'}>
                      {admin.role === 'super_admin' ? 'Super Admin' : 'Editor'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={admin.is_active ? 'success' : 'danger'}>
                      {admin.is_active ? 'Active' : 'Deactivated'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-pws-charcoal/70">
                    {format(new Date(admin.created_at), 'MMM d, yyyy')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-3">
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() =>
                            updateAdmin(admin.id, {
                              role: admin.role === 'super_admin' ? 'editor' : 'super_admin',
                            })
                          }
                          className="text-xs font-medium text-pws-tertiary hover:underline"
                        >
                          Make {admin.role === 'super_admin' ? 'Editor' : 'Super Admin'}
                        </button>
                      )}
                      {!isSelf && (
                        <ConfirmDialog
                          trigger={
                            <button
                              type="button"
                              className={
                                admin.is_active
                                  ? 'text-xs font-medium text-red-600 hover:underline'
                                  : 'text-xs font-medium text-pws-tertiary hover:underline'
                              }
                            >
                              {admin.is_active ? 'Deactivate' : 'Reactivate'}
                            </button>
                          }
                          title={`${admin.is_active ? 'Deactivate' : 'Reactivate'} ${admin.full_name}?`}
                          description={
                            admin.is_active
                              ? 'They will immediately lose access to the admin portal.'
                              : 'They will regain access to the admin portal.'
                          }
                          confirmLabel={admin.is_active ? 'Deactivate' : 'Reactivate'}
                          onConfirm={() => updateAdmin(admin.id, { is_active: !admin.is_active })}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InviteForm({ onInvited }: { onInvited: (admin: Admin) => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InviteAdminValues>({
    resolver: zodResolver(inviteAdminSchema),
    defaultValues: { full_name: '', email: '', role: 'editor' },
  });

  async function onSubmit(values: InviteAdminValues) {
    try {
      const res = await fetch('/api/admin/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Unable to send invitation.');
        return;
      }
      toast.success(`Invitation sent to ${values.email}.`);
      onInvited(data.admin);
    } catch {
      toast.error('Network error. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 grid gap-4 sm:grid-cols-3" noValidate>
      <TextField label="Full name" required {...register('full_name')} error={errors.full_name?.message} />
      <TextField label="Email" type="email" required {...register('email')} error={errors.email?.message} />
      <SelectField label="Role" required {...register('role')}>
        <option value="editor">Editor</option>
        <option value="super_admin">Super Admin</option>
      </SelectField>
      <div className="sm:col-span-3">
        <Button type="submit" size="sm" loading={isSubmitting} disabled={isSubmitting}>
          <ShieldCheck size={16} /> Send Invitation
        </Button>
      </div>
    </form>
  );
}
