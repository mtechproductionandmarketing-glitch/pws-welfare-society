import { redirect } from 'next/navigation';
import { requireSuperAdmin, AuthError } from '@/lib/auth/require-admin';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { ProfileSettings } from './profile-settings';
import { MfaSettings } from './mfa-settings';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  let fullName = '';
  let email = '';
  let mfaRequired = false;
  try {
    const { admin } = await requireSuperAdmin();
    fullName = admin.full_name;
    email = admin.email;
    mfaRequired = admin.role === 'super_admin';
  } catch (err) {
    if (err instanceof AuthError) redirect('/admin/dashboard');
    throw err;
  }

  return (
    <div className="max-w-2xl">
      <AdminPageHeader title="Settings" description="Manage your account and security preferences." />
      <div className="space-y-8">
        <section className="rounded-sm border border-pws-charcoal/10 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-pws-primary">Profile</h2>
          <ProfileSettings initialFullName={fullName} email={email} />
        </section>

        <section className="rounded-sm border border-pws-charcoal/10 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-pws-primary">
            Two-Factor Authentication
          </h2>
          <p className="mt-1 text-sm text-pws-charcoal/60">
            {mfaRequired
              ? 'Required for Super Admin accounts per Society security policy.'
              : 'Strongly recommended for all admin accounts.'}
          </p>
          <div className="mt-4">
            <MfaSettings />
          </div>
        </section>
      </div>
    </div>
  );
}
