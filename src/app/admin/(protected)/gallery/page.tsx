import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { GalleryManager } from './gallery-manager';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  const supabase = await createClient();
  const [{ data: images }, { data: albums }] = await Promise.all([
    supabase.from('gallery_images').select('*').order('sort_order', { ascending: true }),
    supabase.from('albums').select('*').order('sort_order', { ascending: true }),
  ]);

  return (
    <div>
      <AdminPageHeader
        title="Gallery"
        description="Upload, caption, and organize photos shown on the public gallery."
      />
      <GalleryManager initialImages={images ?? []} initialAlbums={albums ?? []} />
    </div>
  );
}
