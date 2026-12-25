'use client';

import imageCompression from 'browser-image-compression';

export async function compressImageFile(file: File) {
  return imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1600,
    useWebWorker: true,
    fileType: file.type || 'image/jpeg',
  });
}

export async function uploadCompressedImage(file: File) {
  const compressedFile = await compressImageFile(file);
  const formData = new FormData();
  formData.append('file', compressedFile);

  const res = await fetch('/api/upload', { method: 'POST', body: formData });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? 'Gagal mengunggah foto.');
  }

  const { url } = (await res.json()) as { url?: string };
  if (!url) throw new Error('Response upload tidak valid.');

  return url;
}
