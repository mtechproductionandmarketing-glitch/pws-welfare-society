import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { NewsForm } from '../news-form';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export default async function EditNewsPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: article } = await supabase.from('news_updates').select('*').eq('id', id).maybeSingle();

  if (!article) notFound();

  return (
    <div>
      <AdminPageHeader title="Edit Article" description={article.title} />
      <NewsForm article={article} />
    </div>
  );
}
