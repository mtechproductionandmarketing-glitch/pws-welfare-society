'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { TextField } from '@/components/ui/field';
import { Button } from '@/components/ui/button';

interface ProfileFormValues {
  full_name: string;
}

interface PasswordFormValues {
  new_password: string;
  confirm_password: string;
}

export function ProfileSettings({ initialFullName, email }: { initialFullName: string; email: string }) {
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: profileSubmitting },
  } = useForm<ProfileFormValues>({ defaultValues: { full_name: initialFullName } });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    control: passwordControl,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: passwordSubmitting },
  } = useForm<PasswordFormValues>({ defaultValues: { new_password: '', confirm_password: '' } });

  const newPasswordValue = useWatch({ control: passwordControl, name: 'new_password' });

  const [savingName, setSavingName] = useState(false);

  async function onSaveName(values: ProfileFormValues) {
    setSavingName(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: values.full_name }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Unable to update name.');
        return;
      }
      toast.success('Name updated.');
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setSavingName(false);
    }
  }

  async function onChangePassword(values: PasswordFormValues) {
    if (values.new_password !== values.confirm_password) {
      toast.error('Passwords do not match.');
      return;
    }
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ new_password: values.new_password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Unable to update password.');
        return;
      }
      toast.success('Password updated.');
      resetPassword();
    } catch {
      toast.error('Network error. Please try again.');
    }
  }

  return (
    <div className="mt-4 space-y-8">
      <form onSubmit={handleProfileSubmit(onSaveName)} className="space-y-4" noValidate>
        <TextField label="Email" value={email} disabled readOnly />
        <TextField
          label="Full name"
          required
          {...registerProfile('full_name', { required: 'Name is required.', minLength: 2 })}
          error={profileErrors.full_name?.message}
        />
        <Button type="submit" size="sm" loading={savingName || profileSubmitting} disabled={savingName}>
          Save Name
        </Button>
      </form>

      <div className="border-t border-pws-charcoal/10 pt-6">
        <h3 className="text-sm font-semibold text-pws-charcoal">Change Password</h3>
        <form onSubmit={handlePasswordSubmit(onChangePassword)} className="mt-3 space-y-4" noValidate>
          <TextField
            label="New password"
            type="password"
            required
            autoComplete="new-password"
            {...registerPassword('new_password', {
              required: 'Password is required.',
              minLength: { value: 8, message: 'Must be at least 8 characters.' },
            })}
            error={passwordErrors.new_password?.message}
          />
          <TextField
            label="Confirm new password"
            type="password"
            required
            autoComplete="new-password"
            {...registerPassword('confirm_password', { required: 'Please confirm your password.' })}
            error={passwordErrors.confirm_password?.message}
          />
          <Button
            type="submit"
            size="sm"
            variant="outline"
            loading={passwordSubmitting}
            disabled={passwordSubmitting || !newPasswordValue}
          >
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}
