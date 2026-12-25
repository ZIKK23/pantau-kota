import Link from 'next/link';
import StatusPage, { statusPrimary, statusSecondary } from '@/components/ui/StatusPage';

export const metadata = { title: 'Halaman tidak ditemukan' };

export default function NotFound() {
  return (
    <StatusPage
      title="Lokasi ini tidak ada di peta"
      message="Halaman atau laporan yang Anda cari tidak ditemukan. Mungkin sudah dihapus atau alamatnya salah."
      pinColor="#677177"
    >
      <Link href="/" className={statusPrimary}>Ke Halaman Utama</Link>
      <Link href="/peta" className={statusSecondary}>Lihat Peta Laporan</Link>
    </StatusPage>
  );
}
