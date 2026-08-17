import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { Newspaper } from 'lucide-react';
import { getPublishedNews } from '@/lib/data/public';
import { getPublicMediaUrl } from '@/lib/utils/media';
import { stripHtml } from '@/lib/utils/sanitize';
import { SectionHeading } from '@/components/public/section-heading';
import { EmptyState } from '@/components/ui/empty-state';

export const metadata: Metadata = {
  title: 'News & Updates',
  description: 'Latest news and updates from the PAF-IAST Welfare Society.',
};

export default async function NewsPage() {
  const articles = await getPublishedNews();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="News & Updates" title="Latest from the Society" />

      {articles.length === 0 ? (
        <div className="mt-10">
          <EmptyState icon={Newspaper} title="No news published yet" />
        </div>
      ) : (
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => {
            const coverUrl = getPublicMediaUrl(article.cover_image_path);
            return (
              <Link key={article.id} href={`/news/${article.slug}`} className="group block">
                <div className="relative aspect-video w-full overflow-hidden rounded-sm bg-pws-offwhite">
                  {coverUrl ? (
                    <Image
                      src={coverUrl}
                      alt={article.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Newspaper className="h-8 w-8 text-pws-secondary/50" />
                    </div>
                  )}
                </div>
                <p className="mt-3 text-xs font-medium uppercase tracking-wide text-pws-tertiary">
                  {article.published_at && format(new Date(article.published_at), 'MMMM d, yyyy')}
                </p>
                <h3 className="font-display mt-1 text-lg font-semibold text-pws-charcoal group-hover:text-pws-primary">
                  {article.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-pws-charcoal/70">
                  {article.excerpt || stripHtml(article.content).slice(0, 140)}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
