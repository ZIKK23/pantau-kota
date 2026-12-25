'use client';

import type { ReactNode } from 'react';
import { mulaiDemo } from '@/lib/demo';

export default function DemoButton({ className, children }: { className: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => mulaiDemo('warga')} className={className}>
      {children}
    </button>
  );
}
