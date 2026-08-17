import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from '@/lib/validation/schemas';
import { buildStoragePath } from '@/lib/utils/media';

/**
 * Handles gallery image upload: validates file type/size server-side
 * (defense in depth alongside the Storage bucket's own allow-list —
 * see supabase/migrations/0005_storage.sql), uploads to Supabase
 * Storage, then inserts the gallery_images row. Requires an active
 * admin session, independently re-verified here.
 */
export async function POST(request: Request) {
  try {
    const { admin } = await requireAdmin();

    const formData = await request.formData();
    const file = formData.get('file');
    const altText = String(formData.get('alt_text') || '');
    const caption = String(formData.get('caption') || '');
    const albumId = String(formData.get('album_id') || '') || null;
    const eventId = String(formData.get('event_id') || '') || null;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }
    if (!altText.trim()) {
      return NextResponse.json(
        { error: 'Alt text is required for accessibility.' },
        { status: 400 }
      );
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
      return NextResponse.json(
        { error: 'Unsupported file type. Use JPEG, PNG, or WebP.' },
        { status: 400 }
      );
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json({ error: 'File exceeds the 5MB size limit.' }, { status: 400 });
    }

    const supabase = await createClient();
    const storagePath = buildStoragePath('gallery', file.name);

    const arrayBuffer = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from('pws-public-media')
      .upload(storagePath, arrayBuffer, { contentType: file.type, upsert: false });

    if (uploadError) {
      console.error('[gallery-upload] storage upload failed', uploadError);
      return NextResponse.json({ error: 'Image upload failed. Please try again.' }, { status: 500 });
    }

    const { data, error: insertError } = await supabase
      .from('gallery_images')
      .insert({
        storage_path: storagePath,
        alt_text: altText.trim(),
        caption: caption.trim() || null,
        album_id: albumId,
        event_id: eventId,
        uploaded_by: admin.id,
      })
      .select()
      .single();

    if (insertError) {
      // Roll back the uploaded object if the DB insert failed, so we
      // don't leave orphaned storage objects behind.
      await supabase.storage.from('pws-public-media').remove([storagePath]);
      console.error('[gallery-upload] insert failed', insertError);
      return NextResponse.json({ error: 'Unable to save image record.' }, { status: 500 });
    }

    return NextResponse.json({ image: data });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error('[gallery-upload] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
