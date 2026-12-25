export default function PageSkeleton({ className = '' }: { className?: string }) {
  const block = 'bg-surface-container-high rounded-2xl animate-pulse motion-reduce:animate-none';
  return (
    <div role="status" aria-label="Memuat halaman" className={`w-full ${className}`}>
      <div className={`${block} h-9 w-56`} />
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${block} h-24`} />
        ))}
      </div>
      <div className={`${block} mt-6 h-72`} />
    </div>
  );
}
