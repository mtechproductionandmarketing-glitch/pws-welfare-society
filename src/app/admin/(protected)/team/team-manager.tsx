'use client';

import { useState } from 'react';
import Image from 'next/image';
import { toast } from 'sonner';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Pencil, Trash2, Users, X } from 'lucide-react';
import type { TeamMember } from '@/types/database';
import { teamMemberSchema, type TeamMemberValues } from '@/lib/validation/schemas';
import { TextField, TextAreaField } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { ImagePicker } from '@/components/admin/image-picker';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { getPublicMediaUrl } from '@/lib/utils/media';

export function TeamManager({ initialMembers }: { initialMembers: TeamMember[] }) {
  const [members, setMembers] = useState(initialMembers);
  const [editing, setEditing] = useState<TeamMember | 'new' | null>(null);

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/team/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      toast.error('Unable to remove team member.');
      return;
    }
    setMembers((prev) => prev.filter((m) => m.id !== id));
    toast.success('Team member removed.');
  }

  function handleSaved(member: TeamMember) {
    setMembers((prev) => {
      const exists = prev.some((m) => m.id === member.id);
      const next = exists ? prev.map((m) => (m.id === member.id ? member : m)) : [...prev, member];
      return next.sort((a, b) => a.sort_order - b.sort_order);
    });
    setEditing(null);
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => setEditing('new')}>
          <Plus size={16} /> Add Team Member
        </Button>
      </div>

      {editing && (
        <div className="mb-6 rounded-sm border border-pws-charcoal/10 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-pws-primary">
              {editing === 'new' ? 'Add Team Member' : 'Edit Team Member'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close form"
              className="p-1 text-pws-charcoal/50 hover:text-pws-charcoal"
            >
              <X size={18} />
            </button>
          </div>
          <TeamMemberForm member={editing === 'new' ? undefined : editing} onSaved={handleSaved} />
        </div>
      )}

      {members.length === 0 ? (
        <EmptyState icon={Users} title="No team members yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => {
            const photoUrl = getPublicMediaUrl(member.photo_path);
            return (
              <div key={member.id} className="flex gap-4 rounded-sm border border-pws-charcoal/10 bg-white p-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-pws-secondary/15">
                  {photoUrl && <Image src={photoUrl} alt={member.full_name} fill className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-pws-charcoal">{member.full_name}</p>
                  <p className="truncate text-sm text-pws-tertiary">{member.role_title}</p>
                  {!member.is_active && (
                    <span className="mt-1 inline-block rounded-full bg-pws-charcoal/10 px-2 py-0.5 text-xs text-pws-charcoal/60">
                      Inactive
                    </span>
                  )}
                  <div className="mt-2 flex gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(member)}
                      aria-label={`Edit ${member.full_name}`}
                      className="rounded-sm p-1.5 text-pws-charcoal/50 hover:bg-pws-offwhite hover:text-pws-primary"
                    >
                      <Pencil size={14} />
                    </button>
                    <ConfirmDialog
                      trigger={
                        <button
                          type="button"
                          aria-label={`Remove ${member.full_name}`}
                          className="rounded-sm p-1.5 text-pws-charcoal/50 hover:bg-pws-offwhite hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      }
                      title={`Remove ${member.full_name}?`}
                      description="This will remove them from the public team page."
                      confirmLabel="Remove"
                      onConfirm={() => handleDelete(member.id)}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TeamMemberForm({
  member,
  onSaved,
}: {
  member?: TeamMember;
  onSaved: (member: TeamMember) => void;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TeamMemberValues>({
    resolver: zodResolver(teamMemberSchema),
    defaultValues: {
      full_name: member?.full_name || '',
      role_title: member?.role_title || '',
      bio: member?.bio || '',
      photo_path: member?.photo_path || '',
      sort_order: member?.sort_order ?? 0,
      is_active: member?.is_active ?? true,
    },
  });

  const photoPath = useWatch({ control, name: 'photo_path' });
  const fullName = useWatch({ control, name: 'full_name' });

  async function onSubmit(values: TeamMemberValues) {
    try {
      const url = member ? `/api/admin/team/${member.id}` : '/api/admin/team';
      const method = member ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Unable to save team member.');
        return;
      }
      toast.success(member ? 'Team member updated.' : 'Team member added.');
      onSaved(data.member);
    } catch {
      toast.error('Network error. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" required {...register('full_name')} error={errors.full_name?.message} />
        <TextField label="Role / title" required {...register('role_title')} error={errors.role_title?.message} />
      </div>
      <TextAreaField label="Bio (optional)" rows={3} {...register('bio')} error={errors.bio?.message} />
      <ImagePicker
        label="Photo"
        namespace="team"
        value={photoPath || ''}
        onChange={(path) => setValue('photo_path', path)}
        altTextSeed={fullName}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Display order"
          type="number"
          {...register('sort_order', { valueAsNumber: true })}
          error={errors.sort_order?.message}
        />
        <label className="flex items-center gap-2 pt-6 text-sm text-pws-charcoal">
          <input type="checkbox" {...register('is_active')} className="h-4 w-4 rounded border-pws-charcoal/30" />
          Visible on public team page
        </label>
      </div>
      <Button type="submit" size="sm" loading={isSubmitting} disabled={isSubmitting}>
        {member ? 'Save Changes' : 'Add Team Member'}
      </Button>
    </form>
  );
}
