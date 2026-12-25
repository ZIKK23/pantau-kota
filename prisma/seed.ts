import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { buatKategori } from './data-contoh';

const databaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL atau DIRECT_URL belum diset.');
}

const pool = new Pool({ connectionString: databaseUrl, max: 1 });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseAdmin =
  supabaseUrl && supabaseServiceRoleKey
    ? createClient(supabaseUrl, supabaseServiceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null;

async function ensureSupabaseAuthUser(
  supabase: SupabaseClient | null,
  {
    email,
    password,
    name,
    role,
  }: {
    email: string;
    password: string;
    name: string;
    role: Role;
  }
) {
  if (!supabase) return;

  const { data: listData, error: listError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  if (listError) {
    throw listError;
  }

  const existing = listData.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());

  // Sandi akun yang sudah ada tidak ditimpa: sandi awal di berkas ini publik
  if (existing) return;

  const { error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, role },
  });

  if (error) throw error;
}

async function syncSupabaseAuthUsers() {
  if (!supabaseAdmin) {
    console.warn('SUPABASE_SERVICE_ROLE_KEY belum diset. Akun Supabase Auth tidak dibuat otomatis.');
    return false;
  }

  if (supabaseServiceRoleKey?.startsWith('sb_publishable_')) {
    console.warn('SUPABASE_SERVICE_ROLE_KEY berisi publishable key. Gunakan service_role/secret key, bukan publishable key.');
    return false;
  }

  try {
    await ensureSupabaseAuthUser(supabaseAdmin, {
      email: 'admin@pantaukota.id',
      password: 'password123',
      name: 'Admin PantauKota',
      role: Role.ADMIN,
    });

    console.log('Akun admin Supabase Auth siap digunakan');
    return true;
  } catch (error) {
    console.warn('Sinkronisasi Supabase Auth dilewati karena service role key tidak valid atau tidak punya akses admin.');
    console.warn('Gunakan SUPABASE_SERVICE_ROLE_KEY dari Supabase Dashboard, bukan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
    return false;
  }
}

async function main() {
  console.log('Memulai seeding database PantauKota...');

  await buatKategori(prisma);
  console.log('Kategori siap digunakan');

  const authSynced = await syncSupabaseAuthUsers();

  await prisma.user.upsert({
    where: { email: 'admin@pantaukota.id' },
    update: {
      name: 'Admin PantauKota',
      role: Role.ADMIN,
      isActive: true,
    },
    create: {
      name: 'Admin PantauKota',
      email: 'admin@pantaukota.id',
      role: Role.ADMIN,
      isActive: true,
    },
  });

  console.log('Admin siap digunakan');

  console.log('');
  console.log('Seeding selesai.');
  console.log('Akun admin, segera ganti sandinya:');
  console.log('  admin@pantaukota.id / password123');
  if (!authSynced) {
    console.log('');
    console.log('Catatan: akun di tabel User sudah dibuat, tetapi akun Supabase Auth belum tersinkron.');
    console.log('Perbaiki SUPABASE_SERVICE_ROLE_KEY lalu jalankan npm run seed lagi, atau buat akun Auth manual di Supabase Dashboard.');
  }
}

main()
  .catch((error) => {
    console.error('Seeding gagal:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
