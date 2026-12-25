'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import StatusPage, { statusPrimary, statusSecondary } from '@/components/ui/StatusPage';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[ErrorPage]', error);
  }, [error]);

  return (
    <StatusPage
      title="Halaman gagal dimuat"
      message="Terjadi gangguan di sistem kami. Coba muat ulang, atau kembali beberapa saat lagi."
      pinColor="#9f403d"
    >
      <button type="button" onClick={reset} className={statusPrimary}>Coba Lagi</button>
      <Link href="/" className={statusSecondary}>Ke Halaman Utama</Link>
    </StatusPage>
  );
}
