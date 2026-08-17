'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { toast } from 'sonner';
import { Upload, X } from 'lucide-react';
import { getPublicMediaUrl } from '@/lib/utils/media';

export function ImagePicker({
  label,
  value,
  onChange,
  namespace = 'media',
  altTextSeed,
}: {
  label: string;
  value: string;
  onChange: (path: string) => void;
  namespace?: string;
  altTextSeed?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const url = getPublicMediaUrl(value);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('namespace', namespace);
      const res = await fetch('/api/admin/media/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Upload failed.');
        return;
      }
      onChange(data.storage_path);
      toast.success('Image uploaded.');
    } catch {
      toast.error('Network error during upload.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-pws-charcoal">{label}</p>
      {url ? (
        <div className="relative aspect-video w-full max-w-sm overflow-hidden rounded-sm border border-pws-charcoal/10 bg-pws-offwhite">
          <Image src={url} alt={altTextSeed || label} fill className="object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Remove image"
            className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
            className="hidden"
            id={`image-picker-${label.replace(/\s+/g, '-')}`}
          />
          <label
            htmlFor={`image-picker-${label.replace(/\s+/g, '-')}`}
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-dashed border-pws-charcoal/25 px-4 py-3 text-sm text-pws-charcoal/60 hover:border-pws-primary hover:text-pws-primary"
          >
            <Upload size={16} />
            {uploading ? 'Uploading…' : 'Choose an image (JPEG, PNG, WebP — max 5MB)'}
          </label>
        </div>
      )}
    </div>
  );
}
