import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { format } from 'date-fns';
import { getNewsBySlug } from '@/lib/data/public';
import { getPublicMediaUrl } from '@/lib/utils/media';
import { sanitizeRichText, stripHtml } from '@/lib/utils/sanitize';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);
  if (!article) return {};
  const description = article.excerpt || stripHtml(article.content).slice(0, 160);
  return {
    title: article.title,
    description,
    openGraph: { title: article.title, description, type: 'article' },
  };
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);
  if (!article) notFound();

  const coverUrl = getPublicMediaUrl(article.cover_image_path);
  // Sanitize again at render time, defense-in-depth alongside the
  // save-time sanitization in the admin news API route.
  const safeContent = sanitizeRichText(article.content);

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
      <p className="text-sm font-medium uppercase tracking-wide text-pws-tertiary">
        {article.published_at && format(new Date(article.published_at), 'MMMM d, yyyy')}
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold text-pws-primary sm:text-4xl">
        {article.title}
      </h1>

      {coverUrl && (
        <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-sm bg-pws-offwhite">
          <Image src={coverUrl} alt={article.title} fill className="object-cover" priority />
        </div>
      )}

      <div
        className="prose prose-neutral mt-10 max-w-none prose-headings:font-display prose-headings:text-pws-primary prose-a:text-pws-tertiary"
        dangerouslySetInnerHTML={{ __html: safeContent }}
      />
    </article>
  );
}
