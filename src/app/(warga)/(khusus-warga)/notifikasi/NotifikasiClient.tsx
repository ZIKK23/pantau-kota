'use client';

import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, MessageCircle, RefreshCw, X } from 'lucide-react';
import Spinner from '@/components/ui/Spinner';
import { useNotifications } from '@/hooks/useNotifications';

function labelHari(iso: string) {
  const hari = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' });
  const kemarin = new Date();
  kemarin.setDate(kemarin.getDate() - 1);
  const label = hari(new Date(iso));
  if (label === hari(new Date())) return 'Hari ini';
  if (label === hari(kemarin)) return 'Kemarin';
  return label;
}

export default function NotifikasiClient() {
  const router = useRouter();
  const { notifikasi, unreadCount, loading, tandaiBaca, tandaiBacaSemua, hapusNotifikasi } = useNotifications();

  const perHari = new Map<string, typeof notifikasi>();
  for (const n of notifikasi) {
    const label = labelHari(n.createdAt);
    perHari.set(label, [...(perHari.get(label) ?? []), n]);
  }

  const buka = async (n: (typeof notifikasi)[number]) => {
    if (!n.dibaca) await tandaiBaca(n.id);
    if (n.laporanId) router.push(`/laporan/${n.laporanId}`);
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-28 sm:pb-12">
      <div className="flex items-center justify-between min-h-11 mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold text-on-surface">Notifikasi</h1>
        {unreadCount > 0 && (
          <button
            onClick={tandaiBacaSemua}
            className="flex items-center gap-2 h-11 px-4 rounded-xl text-sm font-semibold text-primary bg-primary/10 hover:bg-primary/15 transition-colors"
          >
            <CheckCheck className="w-4 h-4" strokeWidth={2} />
            Baca semua
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : notifikasi.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-surface-container-lowest py-16 shadow-ambient">
          <span className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <Bell className="w-7 h-7" strokeWidth={1.75} />
          </span>
          <p className="font-semibold text-on-surface">Belum ada notifikasi</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from(perHari, ([hari, daftar]) => (
            <section key={hari}>
              <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{hari}</h2>
              <ul className="rounded-2xl bg-surface-container-lowest shadow-ambient overflow-hidden">
                {daftar.map((n) => {
                  const Icon = /komentar/i.test(n.judul) ? MessageCircle : /status/i.test(n.judul) ? RefreshCw : Bell;
                  return (
                    <li key={n.id} className="flex items-center border-b last:border-b-0 border-outline-variant/15">
                      <button
                        onClick={() => buka(n)}
                        className="flex-1 min-w-0 flex items-center gap-3 sm:gap-4 p-4 text-left hover:bg-surface-container-low transition-colors"
                      >
                        <span
                          className={`relative w-11 h-11 shrink-0 rounded-full flex items-center justify-center ${
                            n.dibaca ? 'bg-surface-container-low text-muted-foreground' : 'bg-primary/10 text-primary'
                          }`}
                        >
                          <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                          {!n.dibaca && (
                            <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-error ring-2 ring-surface-container-lowest">
                              <span className="sr-only">Belum dibaca</span>
                            </span>
                          )}
                        </span>
                        <span className={`flex-1 min-w-0 text-sm leading-snug line-clamp-2 ${n.dibaca ? 'text-muted-foreground' : 'font-medium text-on-surface'}`}>
                          {n.pesan}
                        </span>
                        <time dateTime={n.createdAt} className="shrink-0 text-xs text-muted-foreground tabular-nums">
                          {new Date(n.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </time>
                      </button>
                      {n.dibaca && (
                        <button
                          onClick={() => hapusNotifikasi(n.id)}
                          aria-label="Hapus notifikasi"
                          className="p-3 mr-1 rounded-xl text-muted-foreground hover:text-error transition-colors"
                        >
                          <X className="w-4 h-4" strokeWidth={2} />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
