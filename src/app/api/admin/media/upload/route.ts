import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from '@/lib/validation/schemas';
import { buildStoragePath } from '@/lib/utils/media';

/**
 * Uploads a single image to Storage and returns its path, WITHOUT
 * creating a gallery_images row — used for single-purpose cover/photo
 * fields (event cover, news cover, program cover, team member photo)
 * that are stored directly as a column on their own table rather than
 * appearing in the public gallery grid. Same validation rules as the
 * gallery upload endpoint (defense in depth alongside the Storage
 * bucket's own allow-list).
 */
export async function POST(request: Request) {
  try {
    await requireAdmin();

    const formData = await request.formData();
    const file = formData.get('file');
    const namespace = String(formData.get('namespace') || 'media');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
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
    const storagePath = buildStoragePath(namespace, file.name);
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await supabase.storage
      .from('pws-public-media')
      .upload(storagePath, arrayBuffer, { contentType: file.type, upsert: false });

    if (uploadError) {
      console.error('[media-upload] storage upload failed', uploadError);
      return NextResponse.json({ error: 'Image upload failed. Please try again.' }, { status: 500 });
    }

    return NextResponse.json({ storage_path: storagePath });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error('[media-upload] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
