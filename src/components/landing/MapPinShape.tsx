export default function MapPinShape({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 40 52" className="w-full h-auto drop-shadow-[0_6px_8px_rgba(42,52,57,0.35)]">
      <path d="M20 51C20 51 38 32 38 19.5A18 18 0 0 0 2 19.5C2 32 20 51 20 51Z" fill={color} stroke="#fff" strokeWidth="2.5" />
      <circle cx="20" cy="19.5" r="7" fill="#fff" />
    </svg>
  );
}
