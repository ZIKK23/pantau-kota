'use client';

import { Eye } from 'lucide-react';
import { mulaiDemo } from '@/lib/demo';

export default function DemoButton() {
  return (
    <button
      type="button"
      onClick={() => mulaiDemo('warga')}
      className="inline-flex items-center gap-2 bg-surface-container-lowest hover:bg-surface-container-low text-primary font-semibold px-5 sm:px-6 py-3.5 rounded-xl transition-colors"
    >
      <Eye className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
      Coba Demo
    </button>
  );
}
