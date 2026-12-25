import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/lib/auth';

// Admin memproses laporan, bukan membuatnya, dan punya peta sendiri.
// /laporan/[id] di luar grup ini karena punya redirect ke detail versi admin.
export default async function KhususWargaLayout({ children }: { children: React.ReactNode }) {
  const session = await getCurrentSession();
  if (session?.user.role === 'ADMIN') redirect('/dashboard');
  return children;
}
