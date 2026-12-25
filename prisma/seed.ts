import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { buatDataContoh, buatKategori } from './data-contoh';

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

async function resetDummyData() {
  await prisma.$transaction([
    prisma.vote.deleteMany(),
    prisma.komentar.deleteMany(),
    prisma.notifikasi.deleteMany(),
    prisma.laporan.deleteMany(),
  ]);
}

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

  if (existing) {
    const { error } = await supabase.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      user_metadata: { name, role },
    });

    if (error) throw error;
    return;
  }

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
    await Promise.all([
      ensureSupabaseAuthUser(supabaseAdmin, {
        email: 'admin@pantaukota.id',
        password: 'password123',
        name: 'Admin PantauKota',
        role: Role.ADMIN,
      }),
      ensureSupabaseAuthUser(supabaseAdmin, {
        email: 'budi@warga.id',
        password: 'password123',
        name: 'Budi Santoso',
        role: Role.WARGA,
      }),
      ensureSupabaseAuthUser(supabaseAdmin, {
        email: 'siti@warga.id',
        password: 'password123',
        name: 'Siti Rahayu',
        role: Role.WARGA,
      }),
      ensureSupabaseAuthUser(supabaseAdmin, {
        email: 'dewi@warga.id',
        password: 'password123',
        name: 'Dewi Anggraini',
        role: Role.WARGA,
      }),
    ]);

    console.log('4 akun Supabase Auth siap digunakan');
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

  const admin = await prisma.user.upsert({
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

  const warga1 = await prisma.user.upsert({
    where: { email: 'budi@warga.id' },
    update: {
      name: 'Budi Santoso',
      role: Role.WARGA,
      isActive: true,
    },
    create: {
      name: 'Budi Santoso',
      email: 'budi@warga.id',
      role: Role.WARGA,
      isActive: true,
    },
  });

  const warga2 = await prisma.user.upsert({
    where: { email: 'siti@warga.id' },
    update: {
      name: 'Siti Rahayu',
      role: Role.WARGA,
      isActive: true,
    },
    create: {
      name: 'Siti Rahayu',
      email: 'siti@warga.id',
      role: Role.WARGA,
      isActive: true,
    },
  });

  const warga3 = await prisma.user.upsert({
    where: { email: 'dewi@warga.id' },
    update: {
      name: 'Dewi Anggraini',
      role: Role.WARGA,
      isActive: true,
    },
    create: {
      name: 'Dewi Anggraini',
      email: 'dewi@warga.id',
      role: Role.WARGA,
      isActive: true,
    },
  });

  await prisma.user.deleteMany({
    where: { email: 'andi@warga.id' },
  });

  console.log('1 Admin dan 3 Warga siap digunakan');

  await resetDummyData();

  await buatDataContoh(prisma, { admin: admin.id, warga: [warga1.id, warga2.id, warga3.id] });
  console.log('Data contoh dibuat');

  console.log('');
  console.log('Seeding selesai.');
  console.log('Akun testing:');
  console.log('  Admin: admin@pantaukota.id / password123');
  console.log('  Warga: budi@warga.id / password123');
  console.log('  Warga: siti@warga.id / password123');
  console.log('  Warga: dewi@warga.id / password123');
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
