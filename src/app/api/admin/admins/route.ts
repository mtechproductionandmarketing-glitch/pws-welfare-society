import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { AuthError, requireSuperAdmin } from '@/lib/auth/require-admin';
import { inviteAdminSchema } from '@/lib/validation/schemas';

/**
 * Invites a new admin account. Super-Admin-only, independently
 * re-verified here (requireSuperAdmin) regardless of what middleware
 * or the UI already checked.
 *
 * Uses the service-role client ONLY for the one operation that
 * legitimately requires it — auth.admin.inviteUserByEmail(), which
 * creates the underlying Supabase Auth user and emails them a
 * password-setup link. The corresponding `admins` table row is then
 * inserted with the normal RLS-governed client (RLS policy
 * admins_insert_super_admin_only already restricts this to super
 * admins, so this insert is doubly enforced).
 */
export async function POST(request: Request) {
  try {
    const { admin: actingAdmin } = await requireSuperAdmin();
    const body = await request.json();
    const parsed = inviteAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }
    const { full_name, email, role } = parsed.data;

    const adminClient = createAdminClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    const { data: invited, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
      email,
      { redirectTo: `${siteUrl}/admin/login` }
    );

    if (inviteError || !invited.user) {
      console.error('[admins-invite] auth invite failed', inviteError);
      const message = inviteError?.message?.includes('already been registered')
        ? 'An account with this email already exists.'
        : 'Unable to send invitation. Please check the email address and try again.';
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: adminRow, error: insertError } = await supabase
      .from('admins')
      .insert({ id: invited.user.id, full_name, email, role, is_active: true })
      .select()
      .single();

    if (insertError) {
      console.error('[admins-invite] admins insert failed', insertError);
      // Roll back the auth user so we don't leave an orphaned account
      // with no corresponding admins row (which would otherwise be
      // permanently locked out of the app but still exist in auth).
      await adminClient.auth.admin.deleteUser(invited.user.id);
      return NextResponse.json({ error: 'Unable to create admin record.' }, { status: 500 });
    }

    void actingAdmin; // acting admin identity already captured by RLS/audit trigger via auth.uid()
    return NextResponse.json({ admin: adminRow });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error('[admins-invite] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
