import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { newsSchema } from '@/lib/validation/schemas';
import { sanitizeRichText } from '@/lib/utils/sanitize';

export async function GET() {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('news_updates')
      .select('*')
      .order('updated_at', { ascending: false });
    if (error) return NextResponse.json({ error: 'Unable to load news.' }, { status: 500 });
    return NextResponse.json({ articles: data ?? [] });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { admin } = await requireAdmin();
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
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ error: 'An article with this slug already exists.' }, { status: 409 });
    }

    // Sanitize rich-text content on save — defense in depth alongside
    // the render-time sanitization in the public article page.
    const safeContent = sanitizeRichText(content);

    const { data, error } = await supabase
      .from('news_updates')
      .insert({
        title,
        slug,
        excerpt: excerpt || null,
        content: safeContent,
        status,
        cover_image_path: cover_image_path || null,
        author_id: admin.id,
      })
      .select()
      .single();

    if (error) {
      console.error('[news-create] failed', error);
      return NextResponse.json({ error: 'Unable to create article.' }, { status: 500 });
    }

    return NextResponse.json({ article: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error('[news-create] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
