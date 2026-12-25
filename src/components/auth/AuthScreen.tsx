"use client";

import React, { useState } from 'react';
import { Eye, EyeOff, ArrowLeft, ArrowRight, Loader2, AlertCircle, ShieldCheck, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import HeroCity from '@/components/landing/HeroCity';
import { akhiriDemo, mulaiDemo } from '@/lib/demo';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

interface AuthScreenProps {
  defaultIsLogin?: boolean;
  initialError?: string;
  initialNotice?: string;
}

export default function AuthScreen({ defaultIsLogin = true, initialError = '', initialNotice = '' }: AuthScreenProps) {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(defaultIsLogin);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState(initialNotice);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
    if (notice) setNotice('');
  };

  const handleLogin = async () => {
    setIsLoading(true);
    setError('');
    setNotice('');

    const supabase = createSupabaseBrowserClient();
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: formData.email.toLowerCase(),
      password: formData.password,
    });

    if (loginError) {
      const message = loginError.message.toLowerCase();
      setError(
        message.includes('email not confirmed')
          ? 'Email belum dikonfirmasi. Buka inbox email Anda lalu klik link konfirmasi dari Supabase.'
          : 'Email atau kata sandi tidak valid. Periksa kembali.'
      );
      setIsLoading(false);
      return;
    }

    akhiriDemo();
    const sessionRes = await fetch('/api/auth/session');
    const session = await sessionRes.json();

    setIsLoading(false);

    if (!session?.user) {
      setError('Akun Anda telah dinonaktifkan oleh Administrator. Silakan hubungi kami untuk informasi lebih lanjut.');
      await supabase.auth.signOut();
      return;
    }

    if (session?.user?.role === 'ADMIN') {
      router.push('/dashboard');
    } else {
      router.push('/beranda');
    }
  };

  // ─── Submit: Register via API ─────────────────────────────────────────────
  const handleRegister = async () => {
    setIsLoading(true);
    setError('');
    setNotice('');

    // Validasi dasar di client
    if (formData.name.trim().length < 2) {
      setError('Nama minimal 2 karakter.');
      setIsLoading(false);
      return;
    }
    if (formData.password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      setIsLoading(false);
      return;
    }

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? 'Terjadi kendala pada sistem');
      setIsLoading(false);
      return;
    }

    setIsLoading(false);
    if (data.needsEmailConfirmation) {
      setIsLogin(true);
      setFormData({ email: formData.email.toLowerCase(), password: '', name: '' });
      setNotice('Pendaftaran berhasil. Kami mengirim link konfirmasi ke email Anda. Buka email tersebut, klik konfirmasi, lalu masuk kembali.');
      return;
    }

    akhiriDemo();
    router.push('/beranda');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      handleLogin();
    } else {
      handleRegister();
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setFormData({ email: '', password: '', name: '' });
    setShowPassword(false);
    setError('');
    setNotice('');
  };

  return (
    // Selalu setinggi layar: form hanya bergulir sendiri kalau benar-benar tidak muat
    <div className="relative w-full h-[100svh] overflow-hidden flex bg-surface-container-lowest font-sans text-on-surface">
      {/* Kota beranimasi, hanya di layar lebar */}
      <div className="is-live hidden lg:block relative shrink-0 w-[54%] overflow-hidden bg-gradient-to-b from-[#c4dfec] via-[#e6eef0] to-[#fbe5cb]">
        <HeroCity className="absolute inset-0 w-full h-full" />

        <div className="relative p-10 xl:p-14">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-surface-container-lowest hover:bg-surface-container-low px-4 py-2.5 rounded-xl text-sm font-semibold text-on-surface shadow-ambient transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} />
            Halaman utama
          </Link>
          <p className="mt-8 xl:mt-10 font-display text-4xl xl:text-5xl 2xl:text-6xl font-extrabold leading-[1.05] tracking-[-0.02em]">
            Lapor Cepat,<br />Tindak Tepat.
          </p>
        </div>
      </div>

      <Link
        href="/"
        className="lg:hidden absolute z-10 top-3 left-3 sm:top-5 sm:left-6 inline-flex items-center gap-2 px-2 py-2 rounded-lg text-sm font-semibold text-primary hover:bg-surface-container-low transition-colors"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={2} />
        Halaman utama
      </Link>

      {/* Form */}
      <div className="flex-1 min-w-0 overflow-y-auto flex px-5 sm:px-12 py-14 lg:py-10 [@media(max-height:480px)]:py-12 bg-surface-container-lowest">
        <div className="w-full max-w-md [@media(max-height:480px)]:max-w-xl m-auto">

          {/* Header */}
          <div className="mb-7 lg:mb-8 [@media(max-height:480px)]:mb-3">
            <h1 className="text-3xl sm:text-4xl [@media(max-height:480px)]:!text-2xl font-display font-extrabold text-on-surface tracking-[-0.02em]">
              {isLogin ? 'Selamat Datang' : 'Buat Akun'}
            </h1>
            <p className="mt-2 text-muted-foreground text-base leading-relaxed text-balance [@media(max-height:700px)]:hidden">
              {isLogin
                ? 'Masuk untuk memantau laporan Anda dan mendukung laporan warga lain.'
                : 'Bergabunglah untuk mulai membagikan bukti dan melaporkan masalah infrastruktur di kota Anda.'}
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="flex items-start gap-2.5 mb-6 p-3.5 bg-red-50 border border-red-100 rounded-lg text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" strokeWidth={2} />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2.5 mb-6 p-3.5 bg-[#006d4a]/10 rounded-lg text-sm text-[#006d4a]">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" strokeWidth={2} />
              <span>{notice}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className={`grid gap-y-4 lg:gap-y-5 gap-x-3 ${isLogin ? '[@media(max-height:480px)]:grid-cols-2' : '[@media(max-height:480px)]:grid-cols-[1fr_1fr_1.3fr]'}`}>
            {!isLogin && (
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-on-surface mb-1.5 [@media(max-height:480px)]:mb-1">
                  Nama lengkap
                </label>
                <input
                  type="text"
                  id="name"
                  autoComplete="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 lg:py-3.5 [@media(max-height:480px)]:!py-2 bg-surface-container-low border border-transparent rounded-xl focus:border-primary focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-[#677177] [@media(max-height:480px)]:placeholder:text-sm text-on-surface text-base"
                  placeholder="Budi Santoso"
                  required={!isLogin}
                  disabled={isLoading}
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-on-surface mb-1.5 [@media(max-height:480px)]:mb-1">
                Alamat email
              </label>
              <input
                type="email"
                id="email"
                autoComplete="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 lg:py-3.5 [@media(max-height:480px)]:!py-2 bg-surface-container-low border border-transparent rounded-xl focus:border-primary focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-[#677177] [@media(max-height:480px)]:placeholder:text-sm text-on-surface text-base"
                placeholder="nama@contoh.com"
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-on-surface mb-1.5 [@media(max-height:480px)]:mb-1">
                {isLogin ? 'Kata sandi' : 'Buat kata sandi'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 lg:py-3.5 [@media(max-height:480px)]:!py-2 pr-12 bg-surface-container-low border border-transparent rounded-xl focus:border-primary focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-[#677177] [@media(max-height:480px)]:placeholder:text-sm text-on-surface text-base"
                  placeholder={isLogin ? "Masukkan kata sandi Anda" : "Minimal 8 karakter"}
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-muted-foreground hover:text-on-surface transition-colors"
                >
                  {showPassword
                    ? <EyeOff className="w-5 h-5" strokeWidth={1.5} />
                    : <Eye className="w-5 h-5" strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="col-span-full w-full mt-2 [@media(max-height:480px)]:mt-1 bg-primary hover:bg-primary-dim disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 [@media(max-height:480px)]:py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-ambient"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isLogin ? 'Memverifikasi...' : 'Membuat akun...'}
                </>
              ) : (
                <>
                  {isLogin ? 'Masuk' : 'Daftar Sekarang'}
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </>
              )}
            </button>

            <div className="col-span-full pt-1 [@media(max-height:480px)]:pt-0 text-center text-base [@media(max-height:480px)]:text-sm">
              <span className="text-[#677177]">
                {isLogin ? "Belum punya akun?" : "Sudah memiliki akun?"}
              </span>{' '}
              <button
                type="button"
                onClick={toggleMode}
                className="text-primary hover:text-primary-dim font-semibold transition-colors"
              >
                {isLogin ? 'Mendaftar' : 'Masuk'}
              </button>
            </div>
          </form>

          {isLogin && (
            <div className="mt-6 [@media(max-height:480px)]:mt-2 [@media(max-height:480px)]:flex [@media(max-height:480px)]:items-center [@media(max-height:480px)]:gap-4">
              <p className="flex items-center gap-3 shrink-0 text-sm text-[#677177] before:h-px before:flex-1 before:bg-outline-variant/40 after:h-px after:flex-1 after:bg-outline-variant/40">
                Coba tanpa daftar
              </p>
              <div className="mt-3 [@media(max-height:480px)]:mt-0 flex-1 grid grid-cols-2 gap-3">
                {([['warga', 'Warga', User], ['admin', 'Admin', ShieldCheck]] as const).map(([peran, label, Icon]) => (
                  <button
                    key={peran}
                    type="button"
                    aria-label={`Coba sebagai ${label}`}
                    onClick={() => mulaiDemo(peran)}
                    className="flex h-12 [@media(max-height:480px)]:h-10 items-center justify-center gap-2 rounded-xl bg-primary/10 font-semibold text-primary transition-colors hover:bg-primary/15"
                  >
                    <Icon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
