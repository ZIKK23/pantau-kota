import { getCurrentSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import DemoBar from '@/components/layout/DemoBar';
import WargaNavbar from '@/components/layout/WargaNavbar';
import { isEmailDemo } from '@/lib/demo';

export const dynamic = 'force-dynamic';

// Layout untuk semua halaman warga: proteksi + navbar
export default async function WargaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  // Server-side guard: belum login → ke halaman login
  if (!session) {
    redirect('/login');
  }
  // Admin dialihkan oleh layout (khusus-warga), kecuali di /laporan/[id]

  return (
    <div className="min-h-screen bg-surface">
      <WargaNavbar />
      {/* Konten halaman */}
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      {isEmailDemo(session.user.email) && <DemoBar role={session.user.role} />}
    </div>
  );
}
