import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { teamMemberSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  try {
    const { admin } = await requireAdmin();
    const body = await request.json();
    const parsed = teamMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }
    const { full_name, role_title, bio, photo_path, sort_order, is_active } = parsed.data;

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('team_members')
      .insert({
        full_name,
        role_title,
        bio: bio || null,
        photo_path: photo_path || null,
        sort_order,
        is_active,
        created_by: admin.id,
      })
      .select()
      .single();

    if (error) {
      console.error('[team-create] failed', error);
      return NextResponse.json({ error: 'Unable to add team member.' }, { status: 500 });
    }

    return NextResponse.json({ member: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
