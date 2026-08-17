import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { teamMemberSchema } from '@/lib/validation/schemas';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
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
      .update({
        full_name,
        role_title,
        bio: bio || null,
        photo_path: photo_path || null,
        sort_order,
        is_active,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[team-update] failed', error);
      return NextResponse.json({ error: 'Unable to update team member.' }, { status: 500 });
    }

    return NextResponse.json({ member: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const supabase = await createClient();
    const { error } = await supabase.from('team_members').delete().eq('id', id);
    if (error) {
      console.error('[team-delete] failed', error);
      return NextResponse.json({ error: 'Unable to remove team member.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
