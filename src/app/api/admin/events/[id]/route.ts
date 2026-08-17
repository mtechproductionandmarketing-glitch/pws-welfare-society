import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { eventSchema } from '@/lib/validation/schemas';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const supabase = await createClient();
    const { data, error } = await supabase.from('events').select('*').eq('id', id).maybeSingle();
    if (error || !data) return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    return NextResponse.json({ event: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }
    const { title, slug, description, location, start_at, end_at, status, cover_image_path, program_id } =
      parsed.data;

    const supabase = await createClient();

    const { data: existing } = await supabase
      .from('events')
      .select('id')
      .eq('slug', slug)
      .neq('id', id)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ error: 'An event with this slug already exists.' }, { status: 409 });
    }

    const { data, error } = await supabase
      .from('events')
      .update({
        title,
        slug,
        description: description || null,
        location: location || null,
        start_at: new Date(start_at).toISOString(),
        end_at: end_at ? new Date(end_at).toISOString() : null,
        status,
        cover_image_path: cover_image_path || null,
        program_id: program_id || null,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[events-update] failed', error);
      return NextResponse.json({ error: 'Unable to update event.' }, { status: 500 });
    }

    return NextResponse.json({ event: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error('[events-update] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const supabase = await createClient();
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) {
      console.error('[events-delete] failed', error);
      return NextResponse.json({ error: 'Unable to delete event.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
