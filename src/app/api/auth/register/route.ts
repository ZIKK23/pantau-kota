import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Pendaftaran ditutup: situs ini untuk showcase, pengunjung memakai mode demo.
export async function POST() {
  return NextResponse.json({ error: 'Pendaftaran ditutup. Silakan coba mode demo.' }, { status: 403 });
}
