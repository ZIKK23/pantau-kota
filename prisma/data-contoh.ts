import { Status, type PrismaClient } from '@prisma/client';

const kategoriData = [
  { nama: 'Jalan Rusak', icon: 'AlertTriangle', warna: '#e67e22' },
  { nama: 'Sampah Menumpuk', icon: 'Trash2', warna: '#e74c3c' },
  { nama: 'Lampu Jalan Mati', icon: 'Lightbulb', warna: '#f39c12' },
  { nama: 'Saluran Air Tersumbat', icon: 'Droplets', warna: '#3498db' },
  { nama: 'Fasilitas Umum Rusak', icon: 'Building2', warna: '#9b59b6' },
  { nama: 'Pohon Tumbang', icon: 'TreePine', warna: '#27ae60' },
];

/** Hanya menambah kategori yang belum ada; ubahan admin tidak ditimpa. */
export async function buatKategori(prisma: PrismaClient) {
  await prisma.kategori.createMany({ data: kategoriData, skipDuplicates: true });
}

/** Laporan contoh beserta dukungan, komentar, dan notifikasinya. Tidak menghapus apa pun. */
export async function buatDataContoh(prisma: PrismaClient, { admin, warga }: { admin: string; warga: string[] }) {
  const now = new Date();
  const hariLalu = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
  // Laporan selesai hilang dari sisi warga setelah 24 jam, jadi dibuat baru saja selesai
  const selesaiAt = now;

  // warga[0] punya satu laporan di tiap status
  const laporanData = [
    {
      createdAt: hariLalu(21),
      judul: 'Jalan berlubang besar di depan Pasar Kosambi',
      deskripsi:
        'Terdapat lubang besar di tengah jalan yang sangat berbahaya bagi pengendara, terutama saat malam hari. Sudah beberapa motor yang hampir jatuh dan satu kejadian jatuh ringan.',
      kategori: 'Jalan Rusak',
      userId: warga[0],
      pendukung: [warga[1], warga[2], admin],
      latitude: -6.9218,
      longitude: 107.6166,
      alamat: 'Jl. Dewi Sartika, Pasar Kosambi, Kota Bandung',
      status: Status.MENUNGGU,
      prioritas: true,
      foto: [
        'https://images.unsplash.com/photo-1793626601469-fb9a21017d36?w=800',
        'https://images.unsplash.com/photo-1742036953114-86479b041e81?w=800',
      ],
    },
    {
      createdAt: hariLalu(8),
      judul: 'Tumpukan sampah seminggu tidak diangkut di Braga',
      deskripsi:
        'Sampah menumpuk di TPS sepanjang 10 meter di kawasan wisata Braga. Bau sangat menyengat dan mulai mengganggu wisatawan dan warga sekitar.',
      kategori: 'Sampah Menumpuk',
      userId: warga[0],
      pendukung: [warga[1], warga[2]],
      latitude: -6.9147,
      longitude: 107.6082,
      alamat: 'Jl. Braga No. 45, Kota Bandung',
      status: Status.DIPROSES,
      foto: [
        'https://images.unsplash.com/photo-1796408883024-2c4f81f81221?w=800',
        'https://images.unsplash.com/photo-1762187547870-83fbeef1afcf?w=800',
      ],
    },
    {
      createdAt: hariLalu(12),
      judul: 'Selokan tersumbat menyebabkan banjir di Cihampelas',
      deskripsi:
        'Saluran air di depan pusat perbelanjaan Cihampelas Walk tersumbat sampah dan tanah. Setiap hujan deras air meluap ke jalan dan mengganggu lalu lintas.',
      kategori: 'Saluran Air Tersumbat',
      userId: warga[1],
      pendukung: [warga[0]],
      latitude: -6.9002,
      longitude: 107.5977,
      alamat: 'Jl. Cihampelas No. 160, Kota Bandung',
      status: Status.MENUNGGU,
      foto: ['https://images.unsplash.com/photo-1789018944652-ff9d5583e173?w=800'],
    },
    {
      createdAt: hariLalu(16),
      judul: 'Bangku taman roboh di Taman Balai Kota',
      deskripsi:
        'Bangku taman di Taman Balai Kota Bandung sudah lapuk dan roboh. Berbahaya terutama untuk anak-anak dan lansia yang sering beristirahat di sini.',
      kategori: 'Fasilitas Umum Rusak',
      userId: warga[0],
      pendukung: [warga[1]],
      latitude: -6.9175,
      longitude: 107.6191,
      alamat: 'Taman Balai Kota, Jl. Merdeka, Kota Bandung',
      status: Status.SELESAI,
      selesaiAt,
      catatanAdmin: 'Perbaikan bangku taman telah selesai dilakukan oleh petugas.',
      fotoPenyelesaian: 'https://images.unsplash.com/photo-1690253525298-d35a3afb0f40?w=800',
      foto: ['https://images.unsplash.com/photo-1670219286484-179d3dd3d047?w=800'],
    },
    {
      createdAt: hariLalu(3),
      judul: 'Aspal jalan mengelupas di Jl. Soekarno-Hatta pasca hujan',
      deskripsi:
        'Lapisan aspal di Jl. Soekarno-Hatta mengelupas parah setelah hujan deras. Terdapat retakan besar sepanjang sekitar 30 meter yang berbahaya bagi pengendara sepeda motor.',
      kategori: 'Jalan Rusak',
      userId: warga[1],
      pendukung: [warga[2]],
      latitude: -6.9482,
      longitude: 107.6531,
      alamat: 'Jl. Soekarno-Hatta, Kota Bandung',
      status: Status.MENUNGGU,
      foto: ['https://images.unsplash.com/photo-1741996950906-5faf36413669?w=800'],
    },
    {
      createdAt: hariLalu(1),
      judul: 'Tempat sampah di depan Alun-alun Bandung rusak',
      deskripsi:
        'Tempat sampah di depan Alun-alun Bandung sudah patah tutupnya. Sampah bertebaran kena angin dan mengganggu wisatawan serta warga yang melintas di Jl. Asia Afrika.',
      kategori: 'Sampah Menumpuk',
      userId: warga[1],
      pendukung: [],
      latitude: -6.9214,
      longitude: 107.6096,
      alamat: 'Jl. Asia Afrika, depan Alun-alun, Kota Bandung',
      status: Status.MENUNGGU,
      foto: ['https://images.unsplash.com/photo-1763401929411-3c748203751a?w=800'],
    },
    {
      createdAt: hariLalu(5),
      judul: 'Lampu jalan mati di Jl. Dipatiukur',
      deskripsi:
        'Lampu jalan di dekat kampus sudah mati beberapa malam. Trotoar menjadi gelap dan rawan bagi mahasiswa yang pulang malam.',
      kategori: 'Lampu Jalan Mati',
      userId: warga[2],
      pendukung: [warga[0], warga[1]],
      latitude: -6.8926,
      longitude: 107.6169,
      alamat: 'Jl. Dipatiukur, Kota Bandung',
      status: Status.DIPROSES,
      foto: ['https://images.unsplash.com/photo-1782821826858-9cf8296f3ca2?w=800'],
    },
    {
      createdAt: hariLalu(2),
      judul: 'Pohon tumbang menutup trotoar di Jl. Ir. H. Juanda',
      deskripsi:
        'Pohon besar tumbang setelah hujan angin dan menutup trotoar. Pejalan kaki terpaksa turun ke badan jalan yang ramai kendaraan.',
      kategori: 'Pohon Tumbang',
      userId: warga[2],
      pendukung: [warga[0]],
      latitude: -6.8853,
      longitude: 107.6137,
      alamat: 'Jl. Ir. H. Juanda (Dago), Kota Bandung',
      status: Status.MENUNGGU,
      foto: ['https://images.unsplash.com/photo-1767416129512-2012f3156f5b?w=800'],
    },
    {
      createdAt: hariLalu(5),
      judul: 'Trotoar rusak dan berlubang di Jl. Riau',
      deskripsi:
        'Ubin trotoar terangkat dan banyak yang hilang. Jalur pemandu tunanetra terputus sehingga menyulitkan penyandang disabilitas.',
      kategori: 'Fasilitas Umum Rusak',
      userId: warga[2],
      pendukung: [warga[0], warga[1], admin],
      latitude: -6.9075,
      longitude: 107.6189,
      alamat: 'Jl. L. L. R.E. Martadinata (Riau), Kota Bandung',
      status: Status.MENUNGGU,
      foto: ['https://images.unsplash.com/photo-1779179015285-120aaa822b1b?w=800'],
    },
  ];

  const komentar: Record<number, { userId: string; isi: string }> = {
    0: { userId: warga[1], isi: 'Saya juga sering lewat sini, lubangnya memang berbahaya.' },
    1: { userId: admin, isi: 'Laporan sudah diteruskan ke petugas lapangan.' },
    3: { userId: warga[0], isi: 'Terima kasih, fasilitas sudah bisa digunakan kembali.' },
  };

  await prisma.$transaction(async (tx) => {
    const ids: string[] = [];
    for (const [i, { kategori, pendukung, ...laporan }] of laporanData.entries()) {
      const { id } = await tx.laporan.create({
        data: {
          ...laporan,
          kategoriId: (await tx.kategori.findUniqueOrThrow({ where: { nama: kategori } })).id,
          voteCount: pendukung.length,
          votes: { create: pendukung.map((userId) => ({ userId })) },
          komentar: { create: komentar[i] ? [komentar[i]] : [] },
        },
      });
      ids.push(id);
    }
    await tx.notifikasi.createMany({
      data: [
        {
          userId: warga[0],
          judul: 'Status laporan diperbarui',
          pesan: 'Laporan "Tumpukan sampah seminggu tidak diangkut di Braga" kini berstatus: Diproses.',
          laporanId: ids[1],
        },
        {
          userId: warga[0],
          judul: 'Status laporan diperbarui',
          pesan: 'Laporan "Bangku taman roboh di Taman Balai Kota" kini berstatus: Selesai.',
          laporanId: ids[3],
        },
        {
          userId: admin,
          judul: 'Laporan baru masuk',
          pesan: 'Ada laporan baru: "Tempat sampah di depan Alun-alun Bandung rusak".',
          laporanId: ids[5],
        },
      ],
    });
  }, { timeout: 60_000 });
}
