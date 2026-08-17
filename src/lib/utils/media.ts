import slugify from 'slugify';

const BUCKET = 'pws-public-media';

/**
 * Builds a public Supabase Storage URL from a stored path. The bucket
 * is public-read (see storage RLS policies), so no signed URL is
 * needed for display.
 */
export function getPublicMediaUrl(storagePath: string | null | undefined): string | null {
  if (!storagePath) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/${BUCKET}/${storagePath}`;
}

/** Generates a URL-safe slug, e.g. for news articles, events, programs. */
export function generateSlug(input: string): string {
  return slugify(input, { lower: true, strict: true, trim: true });
}

/** Builds a namespaced storage path, e.g. "gallery/2026/uuid.webp". */
export function buildStoragePath(namespace: string, filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || 'jpg';
  const id = crypto.randomUUID();
  const year = new Date().getFullYear();
  return `${namespace}/${year}/${id}.${ext}`;
}
