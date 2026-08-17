'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { newsSchema, type NewsValues } from '@/lib/validation/schemas';
import { TextField, TextAreaField, SelectField } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { generateSlug } from '@/lib/utils/media';
import type { NewsUpdate } from '@/types/database';
import { ImagePicker } from '@/components/admin/image-picker';
import { RichTextEditor } from '@/components/admin/rich-text-editor';

export function NewsForm({ article }: { article?: NewsUpdate }) {
  const router = useRouter();
  const [slugTouched, setSlugTouched] = useState(!!article);
  const [showPreview, setShowPreview] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<NewsValues>({
    resolver: zodResolver(newsSchema),
    defaultValues: {
      title: article?.title || '',
      slug: article?.slug || '',
      excerpt: article?.excerpt || '',
      content: article?.content || '',
      status: article?.status || 'draft',
      cover_image_path: article?.cover_image_path || '',
    },
  });

  const title = useWatch({ control, name: 'title' });
  const content = useWatch({ control, name: 'content' });
  const coverImagePath = useWatch({ control, name: 'cover_image_path' });

  async function onSubmit(values: NewsValues) {
    try {
      const url = article ? `/api/admin/news/${article.id}` : '/api/admin/news';
      const method = article ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Unable to save article.');
        return;
      }
      toast.success(
        values.status === 'published'
          ? article
            ? 'Article updated and published.'
            : 'Article published.'
          : 'Draft saved.'
      );
      router.push('/admin/news');
      router.refresh();
    } catch {
      toast.error('Network error. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl space-y-5" noValidate>
      <TextField
        label="Title"
        required
        {...register('title')}
        error={errors.title?.message}
        onChange={(e) => {
          register('title').onChange(e);
          if (!slugTouched) setValue('slug', generateSlug(e.target.value));
        }}
      />
      <TextField
        label="Slug"
        required
        hint="Used in the public URL: /news/your-slug"
        {...register('slug')}
        error={errors.slug?.message}
        onChange={(e) => {
          setSlugTouched(true);
          register('slug').onChange(e);
        }}
      />
      <TextAreaField
        label="Excerpt"
        hint="Short summary shown in article listings. Falls back to auto-generated text if left blank."
        rows={2}
        {...register('excerpt')}
        error={errors.excerpt?.message}
      />

      <ImagePicker
        label="Cover Image"
        namespace="news"
        value={coverImagePath || ''}
        onChange={(path) => setValue('cover_image_path', path)}
        altTextSeed={title}
      />

      <div className="flex items-center justify-between">
        <SelectField label="Status" required className="max-w-xs" {...register('status')}>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </SelectField>
        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="flex items-center gap-1.5 text-sm font-medium text-pws-tertiary hover:underline"
        >
          {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
          {showPreview ? 'Hide preview' : 'Preview'}
        </button>
      </div>

      {showPreview ? (
        <div className="rounded-sm border border-pws-charcoal/10 bg-white p-6">
          <h1 className="font-display text-2xl font-semibold text-pws-primary">{title || 'Untitled'}</h1>
          <div
            className="prose prose-neutral mt-4 max-w-none"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </div>
      ) : (
        <Controller
          name="content"
          control={control}
          render={({ field }) => (
            <RichTextEditor value={field.value} onChange={field.onChange} error={errors.content?.message} />
          )}
        />
      )}

      <div className="flex gap-2 pt-2">
        <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
          {article ? 'Save Changes' : 'Create Article'}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.push('/admin/news')}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
