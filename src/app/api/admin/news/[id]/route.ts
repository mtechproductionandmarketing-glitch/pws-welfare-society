import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { newsSchema } from '@/lib/validation/schemas';
import { sanitizeRichText } from '@/lib/utils/sanitize';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const supabase = await createClient();
    const { data, error } = await supabase.from('news_updates').select('*').eq('id', id).maybeSingle();
    if (error || !data) return NextResponse.json({ error: 'Article not found.' }, { status: 404 });
    return NextResponse.json({ article: data });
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
    const parsed = newsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }
    const { title, slug, excerpt, content, status, cover_image_path } = parsed.data;
    const supabase = await createClient();

    const { data: existing } = await supabase
      .from('news_updates')
      .select('id')
      .eq('slug', slug)
      .neq('id', id)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ error: 'An article with this slug already exists.' }, { status: 409 });
    }

    const safeContent = sanitizeRichText(content);

    const { data, error } = await supabase
      .from('news_updates')
      .update({
        title,
        slug,
        excerpt: excerpt || null,
        content: safeContent,
        status,
        cover_image_path: cover_image_path || null,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[news-update] failed', error);
      return NextResponse.json({ error: 'Unable to update article.' }, { status: 500 });
    }

    return NextResponse.json({ article: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error('[news-update] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const supabase = await createClient();
    const { error } = await supabase.from('news_updates').delete().eq('id', id);
    if (error) {
      console.error('[news-delete] failed', error);
      return NextResponse.json({ error: 'Unable to delete article.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
