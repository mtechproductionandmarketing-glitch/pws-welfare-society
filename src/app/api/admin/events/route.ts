import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { eventSchema } from '@/lib/validation/schemas';

export async function GET() {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('start_at', { ascending: false });
    if (error) return NextResponse.json({ error: 'Unable to load events.' }, { status: 500 });
    return NextResponse.json({ events: data ?? [] });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error('[events-list] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { admin } = await requireAdmin();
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

    // Slug uniqueness check (also enforced by the DB unique constraint,
    // but we check first to return a friendly field-level error).
    const { data: existing } = await supabase
      .from('events')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ error: 'An event with this slug already exists.' }, { status: 409 });
    }

    const { data, error } = await supabase
      .from('events')
      .insert({
        title,
        slug,
        description: description || null,
        location: location || null,
        start_at: new Date(start_at).toISOString(),
        end_at: end_at ? new Date(end_at).toISOString() : null,
        status,
        cover_image_path: cover_image_path || null,
        program_id: program_id || null,
        created_by: admin.id,
      })
      .select()
      .single();

    if (error) {
      console.error('[events-create] failed', error);
      return NextResponse.json({ error: 'Unable to create event.' }, { status: 500 });
    }

    return NextResponse.json({ event: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error('[events-create] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
