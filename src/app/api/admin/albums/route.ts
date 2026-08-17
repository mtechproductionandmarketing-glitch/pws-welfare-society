import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { albumSchema } from '@/lib/validation/schemas';

export async function GET() {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { data, error } = await supabase.from('albums').select('*').order('sort_order');
    if (error) return NextResponse.json({ error: 'Unable to load albums.' }, { status: 500 });
    return NextResponse.json({ albums: data ?? [] });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { admin } = await requireAdmin();
    const body = await request.json();
    const parsed = albumSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input.' }, { status: 400 });
    }
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('albums')
      .insert({ title: parsed.data.title, description: parsed.data.description || null, created_by: admin.id })
      .select()
      .single();
    if (error) return NextResponse.json({ error: 'Unable to create album.' }, { status: 500 });
    return NextResponse.json({ album: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
