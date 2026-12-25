import { NextRequest, NextResponse } from 'next/server';
import { DEMO_COOKIE, emailDemo } from '@/lib/demo';
import { updateSupabaseSession } from '@/lib/supabase/middleware';

const protectedRoutes = [
  '/dashboard',
  '/kelola-kategori',
  '/kelola-laporan',
  '/kelola-user',
  '/laporan/buat',
  '/notifikasi',
  '/beranda',
  '/profil',
];

export default async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const demo = emailDemo(request.cookies.get(DEMO_COOKIE)?.value);

  if (path.startsWith('/api/')) {
    const hanyaBaca = request.method === 'GET' || request.method === 'HEAD';
    if (demo && !hanyaBaca && !path.startsWith('/api/auth/')) {
      const pesan = 'Mode demo hanya untuk melihat-lihat.';
      return NextResponse.json({ error: pesan, message: pesan }, { status: 403 });
    }
    return NextResponse.next();
  }
  if (demo) return NextResponse.next();

  const result = await updateSupabaseSession(request);
  const response = result instanceof NextResponse ? result : result.response;
  const user = result instanceof NextResponse ? null : result.user;

  const isProtectedRoute = protectedRoutes.some((route) => path === route || path.startsWith(`${route}/`));

  if (isProtectedRoute && !user) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return response;
}

export const config = {
  matcher: [
    '/api/:path*',
    '/dashboard/:path*',
    '/kelola-kategori/:path*',
    '/kelola-laporan/:path*',
    '/kelola-user/:path*',
    '/laporan/buat',
    '/notifikasi/:path*',
    '/beranda/:path*',
    '/profil/:path*',
  ],
};
