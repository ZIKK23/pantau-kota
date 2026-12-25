import { NextResponse } from "next/server";
import { getCurrentSession } from '@/lib/auth';
import { isEmailDemo } from '@/lib/demo';
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getCurrentSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const users = await prisma.user.findMany({
      // Demo terbuka untuk siapa saja, jadi nama dan email pengguna asli tidak ikut
      where: isEmailDemo(session.user.email) ? { email: { endsWith: '@demo.invalid' } } : {},
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: { laporan: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("[API /user GET]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
