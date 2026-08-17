'use client';

import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { GalleryImage } from '@/types/database';
import { getPublicMediaUrl } from '@/lib/utils/media';

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const showPrev = useCallback(
    () => setActiveIndex((i) => (i === null ? null : (i - 1 + images.length) % images.length)),
    [images.length]
  );
  const showNext = useCallback(
    () => setActiveIndex((i) => (i === null ? null : (i + 1) % images.length)),
    [images.length]
  );

  useEffect(() => {
    if (activeIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, close, showPrev, showNext]);

  const active = activeIndex !== null ? images[activeIndex] : null;
  const activeUrl = active ? getPublicMediaUrl(active.storage_path) : null;

  return (
    <>
      <div className="columns-2 gap-3 sm:columns-3 lg:columns-4 [&>*]:mb-3">
        {images.map((image, index) => {
          const url = getPublicMediaUrl(image.storage_path);
          if (!url) return null;
          return (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="block w-full overflow-hidden rounded-sm bg-pws-offwhite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pws-tertiary"
            >
              <Image
                src={url}
                alt={image.alt_text}
                width={400}
                height={400}
                loading="lazy"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="h-auto w-full object-cover transition-transform hover:scale-[1.02]"
              />
            </button>
          );
        })}
      </div>

      {active && activeUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 rounded-full p-2 text-white/80 hover:text-white"
          >
            <X size={28} />
          </button>
          <button
            type="button"
            onClick={showPrev}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-white/80 hover:text-white sm:left-6"
          >
            <ChevronLeft size={32} />
          </button>
          <button
            type="button"
            onClick={showNext}
            aria-label="Next image"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-white/80 hover:text-white sm:right-6"
          >
            <ChevronRight size={32} />
          </button>

          <div className="flex max-h-full max-w-4xl flex-col items-center">
            <div className="relative max-h-[75vh] w-full">
              <Image
                src={activeUrl}
                alt={active.alt_text}
                width={1200}
                height={900}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            {active.caption && (
              <p className="mt-4 max-w-2xl text-center text-sm text-white/80">{active.caption}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
