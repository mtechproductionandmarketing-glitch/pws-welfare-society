import 'server-only';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

/**
 * SERVICE-ROLE Supabase client. Bypasses RLS entirely.
 *
 * The `server-only` import above makes Next.js throw a build error if
 * this module is ever imported from a Client Component, as an extra
 * guard rail on top of the env var simply not being prefixed
 * NEXT_PUBLIC_.
 *
 * Use ONLY for operations that legitimately require elevated access
 * and cannot be expressed as an RLS-governed operation on behalf of
 * the calling admin, e.g.:
 *   - supabase.auth.admin.inviteUserByEmail() / createUser() when a
 *     Super Admin provisions a new admin account
 *   - supabase.auth.admin.updateUserById() to deactivate/reactivate
 *     the underlying auth user alongside the admins.is_active flag
 *
 * Every call site using this client MUST independently re-verify the
 * calling admin's session and role before performing the privileged
 * operation — this client does not do that for you.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. ' +
        'The admin client must never be constructed without both.'
    );
  }

  return createSupabaseClient<Database>(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
