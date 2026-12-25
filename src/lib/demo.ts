// Mode demo: pengunjung melihat aplikasi sebagai akun contoh tanpa login.
// Identitasnya hanya cookie, bukan sesi Supabase, dan semua perubahan data
// ditolak di src/middleware.ts.

export const DEMO_COOKIE = 'demo';

const AKUN_DEMO = {
  warga: { email: 'warga@demo.invalid', beranda: '/beranda' },
  admin: { email: 'admin@demo.invalid', beranda: '/dashboard' },
} as const;

export type PeranDemo = keyof typeof AKUN_DEMO;

/** Email akun demo untuk isi cookie, atau null bila bukan mode demo. */
export function emailDemo(cookie: string | undefined): string | null {
  return cookie === 'warga' || cookie === 'admin' ? AKUN_DEMO[cookie].email : null;
}

/** Domain .invalid tidak bisa menerima email, jadi tidak bisa didaftarkan orang lain. */
export function isEmailDemo(email: string): boolean {
  return email.endsWith('@demo.invalid');
}

export function mulaiDemo(peran: PeranDemo) {
  document.cookie = `${DEMO_COOKIE}=${peran}; path=/; max-age=86400; samesite=lax`;
  window.location.href = AKUN_DEMO[peran].beranda;
}

export function akhiriDemo() {
  document.cookie = `${DEMO_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
