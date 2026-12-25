'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from '@/hooks/useAuthSession';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { RealtimePostgresInsertPayload } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';

interface Notifikasi {
  id: string;
  userId: string;
  judul: string;
  pesan: string;
  laporanId: string | null;
  dibaca: boolean;
  createdAt: string;
}

// Lonceng dan halaman notifikasi memakai hook ini bersamaan
const EVENT_BERUBAH = 'notifikasi-berubah';

// Mode demo dijawab 403: perubahannya cukup terlihat di layar pengunjung itu
function muatUlangSemua(res: Response) {
  if (res.status !== 403) window.dispatchEvent(new Event(EVENT_BERUBAH));
}

export function useNotifications() {
  const router = useRouter();
  const { data: session } = useSession();
  const [notifikasi, setNotifikasi] = useState<Notifikasi[]>([]);
  const [loading, setLoading] = useState(true);

  const unreadCount = notifikasi.filter((n) => !n.dibaca).length;

  const fetchNotifikasi = useCallback(async () => {
    try {
      const res = await fetch('/api/notifikasi');
      if (res.ok) {
        const data = await res.json();
        setNotifikasi(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    window.addEventListener(EVENT_BERUBAH, fetchNotifikasi);
    return () => window.removeEventListener(EVENT_BERUBAH, fetchNotifikasi);
  }, [fetchNotifikasi]);

  // Supabase Realtime subscription
  useEffect(() => {
    if (!session?.user?.id) return;

    fetchNotifikasi();

    const supabase = createSupabaseBrowserClient();
    const channelName = `realtime:${session.user.id}:${Date.now()}:${Math.random()
      .toString(36)
      .slice(2)}`;
    
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'Notifikasi',
        },
        (payload: RealtimePostgresInsertPayload<Notifikasi>) => {
          if (payload.new && payload.new.userId === session.user.id) {
            setNotifikasi((prev) => [payload.new as Notifikasi, ...prev]);
            
            // PENTING: Panggil router.refresh() agar Next.js memuat ulang data Server Components
            router.refresh();
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*', // Listen to INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'Laporan',
        },
        () => {
          // Setiap kali ada perubahan di tabel Laporan, refresh halaman
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session?.user?.id, fetchNotifikasi, router]);

  const tandaiBacaSemua = useCallback(async () => {
    const res = await fetch('/api/notifikasi', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
    setNotifikasi((prev) => prev.map((n) => ({ ...n, dibaca: true })));
    muatUlangSemua(res);
  }, []);

  const tandaiBaca = useCallback(async (id: string) => {
    const res = await fetch('/api/notifikasi', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    setNotifikasi((prev) => prev.map((n) => (n.id === id ? { ...n, dibaca: true } : n)));
    muatUlangSemua(res);
  }, []);

  const hapusNotifikasi = useCallback(async (id: string) => {
    const res = await fetch(`/api/notifikasi?id=${id}`, { method: 'DELETE' });
    setNotifikasi((prev) => prev.filter((n) => n.id !== id));
    muatUlangSemua(res);
  }, []);

  return { notifikasi, unreadCount, loading, tandaiBaca, tandaiBacaSemua, hapusNotifikasi };
}
