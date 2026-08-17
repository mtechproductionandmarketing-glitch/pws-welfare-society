'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { volunteerFormSchema, type VolunteerFormValues } from '@/lib/validation/schemas';
import { TextField, TextAreaField, SelectField } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { TurnstileWidget } from '@/components/public/turnstile-widget';

export function GetInvolvedForm() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VolunteerFormValues>({
    resolver: zodResolver(volunteerFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      department_batch: '',
      message: '',
      form_type: 'volunteer',
      turnstileToken: '',
    },
  });

  async function onSubmit(values: VolunteerFormValues) {
    try {
      const res = await fetch('/api/volunteer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Something went wrong. Please try again.');
        return;
      }
      setSubmitted(true);
      reset();
      toast.success('Thanks — we\'ll be in touch soon.');
    } catch {
      toast.error('Network error. Please check your connection and try again.');
    }
  }

  if (submitted) {
    return (
      <div className="rounded-sm border border-pws-secondary/30 bg-pws-secondary/10 p-6" role="status">
        <p className="font-medium text-pws-primary">Thanks for your interest!</p>
        <p className="mt-1 text-sm text-pws-charcoal/70">
          A Society office-bearer will reach out to you shortly.
        </p>
        <Button variant="ghost" size="sm" className="mt-4" onClick={() => setSubmitted(false)}>
          Submit another response
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <SelectField label="I'm interested in" required {...register('form_type')}>
        <option value="volunteer">Membership / Volunteering</option>
        <option value="partner">Partnership / Sponsorship</option>
      </SelectField>
      <TextField label="Name" required {...register('name')} error={errors.name?.message} />
      <TextField
        label="Email"
        type="email"
        required
        {...register('email')}
        error={errors.email?.message}
      />
      <TextField label="Phone" {...register('phone')} error={errors.phone?.message} />
      <TextField
        label="Department / Batch"
        hint="e.g. BS Computer Science, 2025"
        {...register('department_batch')}
        error={errors.department_batch?.message}
      />
      <TextAreaField
        label="Message"
        required
        hint="Tell us a bit about how you'd like to get involved."
        {...register('message')}
        error={errors.message?.message}
      />
      <TurnstileWidget onVerify={(token) => setValue('turnstileToken', token)} />
      {errors.turnstileToken && (
        <p className="text-xs text-red-600">{errors.turnstileToken.message}</p>
      )}
      <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
        Submit
      </Button>
    </form>
  );
}
