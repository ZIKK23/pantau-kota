import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { getCurrentSession, getSupabaseAuthUser } from '@/lib/auth';
import { validateUploadFile, handleApiError } from '@/lib/api-helpers';
import { MAX_FILE_SIZE_BYTES, ALLOWED_IMAGE_MIME_TYPES } from '@/lib/constants';
import { FOTO_BUCKET } from '@/lib/storage';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const [session, authUser] = await Promise.all([getCurrentSession(), getSupabaseAuthUser()]);
    if (!session?.user?.id || !authUser) {
      return NextResponse.json({ error: 'Tidak terautentikasi.' }, { status: 401 });
    }

    const file = (await req.formData()).get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'File tidak ditemukan.' }, { status: 400 });
    }

    const validation = validateUploadFile(file, MAX_FILE_SIZE_BYTES, ALLOWED_IMAGE_MIME_TYPES);
    if (!validation.isValid) {
      return NextResponse.json({ error: validation.errors.join('. ') }, { status: 400 });
    }

    // Encode ulang: memastikan isinya benar gambar dan membuang EXIF (termasuk lokasi GPS)
    let foto: Buffer;
    try {
      foto = await sharp(Buffer.from(await file.arrayBuffer()))
        .rotate()
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
    } catch {
      return NextResponse.json({ error: 'File bukan gambar yang valid.' }, { status: 400 });
    }

    // Folder = auth uid, dicocokkan oleh policy di prisma/supabase-security.sql
    const path = `${authUser.id}/${randomUUID()}.webp`;
    const storage = (await createSupabaseServerClient()).storage.from(FOTO_BUCKET);
    const { error } = await storage.upload(path, foto, {
      contentType: 'image/webp',
      cacheControl: '31536000',
    });
    if (error) throw error;

    return NextResponse.json({ url: storage.getPublicUrl(path).data.publicUrl });
  } catch (error) {
    return handleApiError(error, 'POST /upload');
  }
}
