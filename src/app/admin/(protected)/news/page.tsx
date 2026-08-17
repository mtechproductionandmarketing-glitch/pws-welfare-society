import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Plus, Newspaper } from 'lucide-react';
import { NewsTable } from './news-table';

export const dynamic = 'force-dynamic';

export default async function AdminNewsPage() {
  const supabase = await createClient();
  const { data: articles } = await supabase
    .from('news_updates')
    .select('*')
    .order('updated_at', { ascending: false });

  return (
    <div>
      <AdminPageHeader
        title="News & Updates"
        description="Write, edit, and publish Society news."
        actions={
          <Button href="/admin/news/new" size="sm">
            <Plus size={16} /> New Article
          </Button>
        }
      />
      {!articles || articles.length === 0 ? (
        <EmptyState icon={Newspaper} title="No articles yet" description="Write your first article to get started." />
      ) : (
        <NewsTable articles={articles} />
      )}
    </div>
  );
}
