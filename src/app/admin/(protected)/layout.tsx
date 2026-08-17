import { redirect } from 'next/navigation';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { AdminSidebar } from '@/components/admin/admin-sidebar';

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  let admin;
  try {
    ({ admin } = await requireAdmin());
  } catch (err) {
    if (err instanceof AuthError) {
      redirect('/admin/login');
    }
    throw err;
  }

  return (
    <div className="flex min-h-screen flex-col bg-pws-offwhite lg:flex-row">
      <AdminSidebar admin={admin} />
      <main className="flex-1 overflow-x-hidden px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        {children}
      </main>
    </div>
  );
}
