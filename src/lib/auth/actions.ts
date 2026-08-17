'use server';

import { createClient } from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validation/schemas';
import { redirect } from 'next/navigation';

export interface LoginActionState {
  error?: string;
}

/**
 * Handles admin login. Delegates all credential verification to
 * Supabase Auth (industry-standard hashing) — never touches or stores
 * a password directly. After a successful sign-in, confirms an active
 * admins record exists before allowing the redirect; otherwise signs
 * the user back out and reports an error, so a Supabase Auth user
 * without an admins row (or a deactivated one) can never reach the
 * dashboard.
 */
export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid input.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: 'Invalid email or password.' };
  }

  const { data: admin } = await supabase
    .from('admins')
    .select('is_active')
    .eq('id', data.user.id)
    .maybeSingle();

  if (!admin || !admin.is_active) {
    await supabase.auth.signOut();
    return { error: 'This account does not have active admin access.' };
  }

  redirect('/admin/dashboard');
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}
