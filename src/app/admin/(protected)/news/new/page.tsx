import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { NewsForm } from '../news-form';

export default function NewNewsPage() {
  return (
    <div>
      <AdminPageHeader title="New Article" description="Write a new news update." />
      <NewsForm />
    </div>
  );
}
