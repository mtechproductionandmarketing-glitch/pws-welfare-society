import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { galleryImageUpdateSchema } from '@/lib/validation/schemas';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = galleryImageUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { caption, alt_text, album_id, event_id, sort_order } = parsed.data;
    const { data, error } = await supabase
      .from('gallery_images')
      .update({
        caption: caption || null,
        alt_text,
        album_id: album_id || null,
        event_id: event_id || null,
        ...(sort_order !== undefined ? { sort_order } : {}),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[gallery-update] failed', error);
      return NextResponse.json({ error: 'Unable to update image.' }, { status: 500 });
    }

    return NextResponse.json({ image: data });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error('[gallery-update] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const supabase = await createClient();

    const { data: image } = await supabase
      .from('gallery_images')
      .select('storage_path')
      .eq('id', id)
      .maybeSingle();

    const { error } = await supabase.from('gallery_images').delete().eq('id', id);
    if (error) {
      console.error('[gallery-delete] db delete failed', error);
      return NextResponse.json({ error: 'Unable to delete image.' }, { status: 500 });
    }

    if (image?.storage_path) {
      await supabase.storage.from('pws-public-media').remove([image.storage_path]);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error('[gallery-delete] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
