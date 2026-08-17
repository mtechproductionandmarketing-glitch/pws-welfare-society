import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';

const profileSchema = z.object({
  full_name: z.string().trim().min(2, 'Name is required.').max(150).optional(),
  new_password: z.string().min(8, 'Password must be at least 8 characters.').optional(),
});

export async function PATCH(request: Request) {
  try {
    const { userId } = await requireAdmin();
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    if (parsed.data.new_password) {
      const { error: authError } = await supabase.auth.updateUser({
        password: parsed.data.new_password,
      });
      if (authError) {
        console.error('[profile-update] password update failed', authError);
        return NextResponse.json({ error: 'Unable to update password.' }, { status: 500 });
      }
    }

    if (parsed.data.full_name) {
      const { error: dbError } = await supabase
        .from('admins')
        .update({ full_name: parsed.data.full_name })
        .eq('id', userId);
      if (dbError) {
        console.error('[profile-update] name update failed', dbError);
        return NextResponse.json({ error: 'Unable to update name.' }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
