import MapPinShape from '@/components/landing/MapPinShape';

interface StatusPageProps {
  title: string;
  message: string;
  pinColor: string;
  children: React.ReactNode;
}

/** Halaman penuh untuk 404 dan error. */
export default function StatusPage({ title, message, pinColor, children }: StatusPageProps) {
  return (
    <main className="min-h-[100svh] flex flex-col items-center justify-center text-center px-6 py-16 bg-surface">
      <div className="landing-pin w-14" aria-hidden="true">
        <MapPinShape color={pinColor} />
      </div>
      <h1 className="mt-8 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.02em] text-on-surface text-balance">
        {title}
      </h1>
      <p className="mt-4 text-muted-foreground leading-relaxed max-w-md">{message}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
    </main>
  );
}

export const statusPrimary =
  'inline-flex items-center bg-primary hover:bg-primary-dim text-white font-semibold px-6 py-3.5 rounded-xl transition-colors';
export const statusSecondary =
  'inline-flex items-center bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-semibold px-6 py-3.5 rounded-xl transition-colors';
