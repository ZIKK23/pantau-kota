// Isi data untuk mode demo (src/lib/demo.ts). Aman untuk DB online: hanya menambah.
// Tanggalnya dijaga tetap baru oleh src/app/api/cron/route.ts.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role } from '@prisma/client';
import { Pool } from 'pg';
import { buatDataContoh, buatKategori } from './data-contoh';

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error('DIRECT_URL atau DATABASE_URL belum diset.');

const pool = new Pool({ connectionString, max: 1 });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function akun(email: string, name: string, role: Role = Role.WARGA) {
  const user = await prisma.user.upsert({
    where: { email: `${email}@demo.invalid` },
    update: { name, role, isActive: true },
    create: { email: `${email}@demo.invalid`, name, role },
  });
  return user.id;
}

async function main() {
  console.log(`Database: ${new URL(connectionString!).host}`);
  await buatKategori(prisma);
  const admin = await akun('admin', 'Admin Demo', Role.ADMIN);
  const warga = [
    await akun('warga', 'Raka Pratama'),
    await akun('rina', 'Rina Wulandari'),
    await akun('dimas', 'Dimas Saputra'),
  ];

  if (await prisma.laporan.count({ where: { userId: { in: warga } } })) {
    console.log('Data contoh sudah ada, tidak ada yang ditambah.');
    return;
  }
  await buatDataContoh(prisma, { admin, warga });
  console.log('Akun dan laporan contoh dibuat.');
}

main()
  .catch((error) => {
    console.error('Seed demo gagal:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
