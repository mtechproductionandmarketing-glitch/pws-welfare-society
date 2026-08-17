'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { toast } from 'sonner';
import { Upload, Trash2, Pencil, X, Check } from 'lucide-react';
import type { Album, GalleryImage } from '@/types/database';
import { getPublicMediaUrl } from '@/lib/utils/media';
import { Button } from '@/components/ui/button';
import { TextField, SelectField } from '@/components/ui/field';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Images } from 'lucide-react';

export function GalleryManager({
  initialImages,
  initialAlbums,
}: {
  initialImages: GalleryImage[];
  initialAlbums: Album[];
}) {
  const [images, setImages] = useState(initialImages);
  const [albums, setAlbums] = useState(initialAlbums);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newAlbumTitle, setNewAlbumTitle] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadAlt, setUploadAlt] = useState('');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadAlbum, setUploadAlbum] = useState('');

  async function handleUpload(file: File) {
    if (!uploadAlt.trim()) {
      toast.error('Please enter alt text before uploading.');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('alt_text', uploadAlt);
      formData.append('caption', uploadCaption);
      if (uploadAlbum) formData.append('album_id', uploadAlbum);

      const res = await fetch('/api/admin/gallery/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Upload failed.');
        return;
      }
      setImages((prev) => [data.image, ...prev]);
      setUploadAlt('');
      setUploadCaption('');
      setUploadAlbum('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast.success('Image uploaded.');
    } catch {
      toast.error('Network error during upload.');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      toast.error('Unable to delete image.');
      return;
    }
    setImages((prev) => prev.filter((img) => img.id !== id));
    toast.success('Image deleted.');
  }

  async function handleSaveEdit(image: GalleryImage, altText: string, caption: string, albumId: string) {
    const res = await fetch(`/api/admin/gallery/${image.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alt_text: altText, caption, album_id: albumId || undefined }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Unable to save changes.');
      return;
    }
    setImages((prev) => prev.map((img) => (img.id === image.id ? data.image : img)));
    setEditingId(null);
    toast.success('Image updated.');
  }

  async function handleCreateAlbum() {
    if (!newAlbumTitle.trim()) return;
    const res = await fetch('/api/admin/albums', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newAlbumTitle }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Unable to create album.');
      return;
    }
    setAlbums((prev) => [...prev, data.album]);
    setNewAlbumTitle('');
    toast.success('Album created.');
  }

  return (
    <div className="space-y-8">
      {/* Upload panel */}
      <div className="rounded-sm border border-pws-charcoal/10 bg-white p-5">
        <h2 className="font-display text-base font-semibold text-pws-primary">Upload Image</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            label="Alt text"
            required
            hint="Describes the image for screen readers"
            value={uploadAlt}
            onChange={(e) => setUploadAlt(e.target.value)}
          />
          <TextField
            label="Caption (optional)"
            value={uploadCaption}
            onChange={(e) => setUploadCaption(e.target.value)}
          />
          <SelectField label="Album (optional)" value={uploadAlbum} onChange={(e) => setUploadAlbum(e.target.value)}>
            <option value="">No album</option>
            {albums.map((album) => (
              <option key={album.id} value={album.id}>
                {album.title}
              </option>
            ))}
          </SelectField>
          <div className="flex items-end gap-2">
            <TextField
              label="New album"
              value={newAlbumTitle}
              onChange={(e) => setNewAlbumTitle(e.target.value)}
              placeholder="e.g. Winter Camp 2026"
            />
            <Button variant="outline" size="sm" type="button" onClick={handleCreateAlbum}>
              Add
            </Button>
          </div>
        </div>
        <div className="mt-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
            }}
            className="hidden"
            id="gallery-file-input"
          />
          <label
            htmlFor="gallery-file-input"
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm bg-pws-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#004d00] aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
            aria-disabled={uploading}
          >
            {uploading && (
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                aria-hidden="true"
              />
            )}
            <Upload size={16} /> {uploading ? 'Uploading…' : 'Choose Image (JPEG, PNG, WebP — max 5MB)'}
          </label>
        </div>
      </div>

      {/* Grid */}
      {images.length === 0 ? (
        <EmptyState icon={Images} title="No images uploaded yet" />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image) => (
            <GalleryCard
              key={image.id}
              image={image}
              albums={albums}
              editing={editingId === image.id}
              onStartEdit={() => setEditingId(image.id)}
              onCancelEdit={() => setEditingId(null)}
              onSave={handleSaveEdit}
              onDelete={() => handleDelete(image.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function GalleryCard({
  image,
  albums,
  editing,
  onStartEdit,
  onCancelEdit,
  onSave,
  onDelete,
}: {
  image: GalleryImage;
  albums: Album[];
  editing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSave: (image: GalleryImage, altText: string, caption: string, albumId: string) => void;
  onDelete: () => void;
}) {
  const [altText, setAltText] = useState(image.alt_text);
  const [caption, setCaption] = useState(image.caption || '');
  const [albumId, setAlbumId] = useState(image.album_id || '');
  const url = getPublicMediaUrl(image.storage_path);

  return (
    <div className="overflow-hidden rounded-sm border border-pws-charcoal/10 bg-white">
      <div className="relative aspect-square bg-pws-offwhite">
        {url && <Image src={url} alt={image.alt_text} fill className="object-cover" />}
      </div>
      {editing ? (
        <div className="space-y-2 p-3">
          <input
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Alt text"
            className="w-full rounded-sm border border-pws-charcoal/20 px-2 py-1 text-xs"
          />
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Caption"
            className="w-full rounded-sm border border-pws-charcoal/20 px-2 py-1 text-xs"
          />
          <select
            value={albumId}
            onChange={(e) => setAlbumId(e.target.value)}
            className="w-full rounded-sm border border-pws-charcoal/20 px-2 py-1 text-xs"
          >
            <option value="">No album</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-1">
            <button
              type="button"
              onClick={onCancelEdit}
              className="rounded-sm p-1.5 text-pws-charcoal/50 hover:bg-pws-offwhite"
              aria-label="Cancel"
            >
              <X size={14} />
            </button>
            <button
              type="button"
              onClick={() => onSave(image, altText, caption, albumId)}
              className="rounded-sm p-1.5 text-pws-tertiary hover:bg-pws-offwhite"
              aria-label="Save"
            >
              <Check size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-3">
          <p className="truncate text-xs text-pws-charcoal/70">{image.caption || image.alt_text}</p>
          <div className="mt-2 flex justify-end gap-1">
            <button
              type="button"
              onClick={onStartEdit}
              className="rounded-sm p-1.5 text-pws-charcoal/50 hover:bg-pws-offwhite hover:text-pws-primary"
              aria-label="Edit image"
            >
              <Pencil size={14} />
            </button>
            <ConfirmDialog
              trigger={
                <button
                  type="button"
                  className="rounded-sm p-1.5 text-pws-charcoal/50 hover:bg-pws-offwhite hover:text-red-600"
                  aria-label="Delete image"
                >
                  <Trash2 size={14} />
                </button>
              }
              title="Delete this image?"
              description="This will permanently remove the image from the gallery and storage."
              confirmLabel="Delete"
              onConfirm={onDelete}
            />
          </div>
        </div>
      )}
    </div>
  );
}
