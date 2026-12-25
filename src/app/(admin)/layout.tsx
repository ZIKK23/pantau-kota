import { getCurrentSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AdminLayoutClient from '@/components/layout/AdminLayoutClient';
import DemoBar from '@/components/layout/DemoBar';
import { isEmailDemo } from '@/lib/demo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin' };

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  if (!session) redirect('/login');
  if (session.user.role !== 'ADMIN') redirect('/profil'); // Redirect warga ke profil warga

  return (
    <div className="flex min-h-screen bg-surface overflow-x-hidden">
      <AdminLayoutClient adminName={session.user.name ?? 'Admin'}>
        {children}
      </AdminLayoutClient>
      {isEmailDemo(session.user.email) && <DemoBar role={session.user.role} />}
    </div>
  );
}
