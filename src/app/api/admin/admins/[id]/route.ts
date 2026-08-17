import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireSuperAdmin } from '@/lib/auth/require-admin';
import { updateAdminRoleSchema } from '@/lib/validation/schemas';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { admin: actingAdmin } = await requireSuperAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = updateAdminRoleSchema.safeParse({ ...body, admin_id: id });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }

    // Prevent a Super Admin from deactivating or demoting their own
    // account, which could otherwise lock every admin out if it were
    // the last active Super Admin.
    if (id === actingAdmin.id) {
      if (parsed.data.is_active === false) {
        return NextResponse.json({ error: 'You cannot deactivate your own account.' }, { status: 400 });
      }
      if (parsed.data.role === 'editor') {
        return NextResponse.json(
          { error: 'You cannot remove your own Super Admin role.' },
          { status: 400 }
        );
      }
    }

    const supabase = await createClient();
    const update: Record<string, unknown> = {};
    if (parsed.data.role !== undefined) update.role = parsed.data.role;
    if (parsed.data.is_active !== undefined) update.is_active = parsed.data.is_active;

    const { data, error } = await supabase.from('admins').update(update).eq('id', id).select().single();

    if (error) {
      console.error('[admins-update] failed', error);
      return NextResponse.json({ error: 'Unable to update admin.' }, { status: 500 });
    }

    return NextResponse.json({ admin: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error('[admins-update] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
