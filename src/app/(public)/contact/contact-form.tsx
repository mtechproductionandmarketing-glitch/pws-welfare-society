'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { contactFormSchema, type ContactFormValues } from '@/lib/validation/schemas';
import { TextField, TextAreaField } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { TurnstileWidget } from '@/components/public/turnstile-widget';

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: '', email: '', subject: '', message: '', turnstileToken: '' },
  });

  async function onSubmit(values: ContactFormValues) {
    try {
      const res = await fetch('/api/contact', {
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
      toast.success('Message sent — we\'ll get back to you soon.');
    } catch {
      toast.error('Network error. Please check your connection and try again.');
    }
  }

  if (submitted) {
    return (
      <div className="rounded-sm border border-pws-secondary/30 bg-pws-secondary/10 p-6" role="status">
        <p className="font-medium text-pws-primary">Thanks for reaching out!</p>
        <p className="mt-1 text-sm text-pws-charcoal/70">
          We&apos;ve received your message and will respond as soon as possible.
        </p>
        <Button variant="ghost" size="sm" className="mt-4" onClick={() => setSubmitted(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <TextField label="Name" required {...register('name')} error={errors.name?.message} />
      <TextField
        label="Email"
        type="email"
        required
        {...register('email')}
        error={errors.email?.message}
      />
      <TextField label="Subject" {...register('subject')} error={errors.subject?.message} />
      <TextAreaField
        label="Message"
        required
        {...register('message')}
        error={errors.message?.message}
      />
      <TurnstileWidget onVerify={(token) => setValue('turnstileToken', token)} />
      {errors.turnstileToken && (
        <p className="text-xs text-red-600">{errors.turnstileToken.message}</p>
      )}
      <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
        Send Message
      </Button>
    </form>
  );
}
