'use client';

import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { eventSchema, type EventValues } from '@/lib/validation/schemas';
import { TextField, TextAreaField, SelectField } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { generateSlug } from '@/lib/utils/media';
import { useState } from 'react';
import type { Event, Program } from '@/types/database';
import { ImagePicker } from '@/components/admin/image-picker';

export function EventForm({
  event,
  programs,
}: {
  event?: Event;
  programs: Program[];
}) {
  const router = useRouter();
  const [slugTouched, setSlugTouched] = useState(!!event);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<EventValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: event?.title || '',
      slug: event?.slug || '',
      description: event?.description || '',
      location: event?.location || '',
      start_at: event?.start_at ? toLocalInput(event.start_at) : '',
      end_at: event?.end_at ? toLocalInput(event.end_at) : '',
      status: event?.status || 'upcoming',
      cover_image_path: event?.cover_image_path || '',
      program_id: event?.program_id || '',
    },
  });

  const title = useWatch({ control, name: 'title' });
  const coverImagePath = useWatch({ control, name: 'cover_image_path' });

  async function onSubmit(values: EventValues) {
    try {
      const url = event ? `/api/admin/events/${event.id}` : '/api/admin/events';
      const method = event ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Unable to save event.');
        return;
      }
      toast.success(event ? 'Event updated.' : 'Event created.');
      router.push('/admin/events');
      router.refresh();
    } catch {
      toast.error('Network error. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-5" noValidate>
      <TextField
        label="Title"
        required
        {...register('title')}
        error={errors.title?.message}
        onChange={(e) => {
          register('title').onChange(e);
          if (!slugTouched) setValue('slug', generateSlug(e.target.value));
        }}
      />
      <TextField
        label="Slug"
        required
        hint="Used in the public URL: /events/your-slug"
        {...register('slug')}
        error={errors.slug?.message}
        onChange={(e) => {
          setSlugTouched(true);
          register('slug').onChange(e);
        }}
      />
      <TextAreaField label="Description" {...register('description')} error={errors.description?.message} />
      <TextField label="Location" {...register('location')} error={errors.location?.message} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Start date & time"
          type="datetime-local"
          required
          {...register('start_at')}
          error={errors.start_at?.message}
        />
        <TextField
          label="End date & time"
          type="datetime-local"
          {...register('end_at')}
          error={errors.end_at?.message}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Status" required {...register('status')}>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
          <option value="cancelled">Cancelled</option>
        </SelectField>
        <SelectField label="Program (optional)" {...register('program_id')}>
          <option value="">None</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </SelectField>
      </div>

      <ImagePicker
        label="Cover Image"
        value={coverImagePath || ''}
        onChange={(path) => setValue('cover_image_path', path)}
        altTextSeed={title}
      />

      <div className="flex gap-2 pt-2">
        <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
          {event ? 'Save Changes' : 'Create Event'}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.push('/admin/events')}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function toLocalInput(isoString: string): string {
  const d = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
