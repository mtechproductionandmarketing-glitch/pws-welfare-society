import type { Metadata } from 'next';
import { getAllGalleryImages } from '@/lib/data/public';
import { SectionHeading } from '@/components/public/section-heading';
import { EmptyState } from '@/components/ui/empty-state';
import { Images } from 'lucide-react';
import { GalleryGrid } from './gallery-grid';

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Photos from PWS events, programs, and campus activities.',
};

export default async function GalleryPage() {
  const images = await getAllGalleryImages();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Gallery"
        title="Photo Gallery"
        description="Moments captured across our events, programs, and campus community."
      />
      {images.length === 0 ? (
        <div className="mt-10">
          <EmptyState icon={Images} title="No photos uploaded yet" />
        </div>
      ) : (
        <div className="mt-10">
          <GalleryGrid images={images} />
        </div>
      )}
    </div>
  );
}
