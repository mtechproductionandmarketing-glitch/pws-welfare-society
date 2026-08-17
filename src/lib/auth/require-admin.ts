import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type { Admin } from '@/types/database';

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/**
 * Independently re-verifies the caller is an authenticated, active
 * admin. Call this at the START of every admin Server Action and
 * every /api/admin/* route handler — middleware already blocks
 * unauthenticated/inactive requests, but per SRD §33 ("Every sensitive
 * server operation must independently verify authorization") we never
 * rely on middleware alone.
 *
 * Throws AuthError (401/403) if verification fails. Callers should
 * catch this and return an appropriate response — never let it leak
 * a raw stack trace to the client.
 */
export async function requireAdmin(): Promise<{ admin: Admin; userId: string }> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new AuthError('Not authenticated', 401);
  }

  const { data: admin, error: adminError } = await supabase
    .from('admins')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (adminError || !admin || !admin.is_active) {
    throw new AuthError('Not authorized', 403);
  }

  return { admin, userId: user.id };
}

/**
 * Same as requireAdmin(), but additionally requires role='super_admin'.
 * Use for admin user management and any Super-Admin-only operation.
 */
export async function requireSuperAdmin(): Promise<{ admin: Admin; userId: string }> {
  const result = await requireAdmin();
  if (result.admin.role !== 'super_admin') {
    throw new AuthError('Super Admin access required', 403);
  }
  return result;
}
