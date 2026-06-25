import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/client";

async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("pharma_admin")?.value;
  if (!token) return false;
  const session = await prisma.adminSession.findFirst({
    where: { token: `admin:${token}`, expiresAt: { gt: new Date() } },
  });
  return !!session;
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { canonicalName } = await req.json();
  if (!canonicalName?.trim()) {
    return NextResponse.json({ error: "Name required." }, { status: 400 });
  }

  // All hospitals initially added to Hyderabad (the only city for now)
  const hyderabad = await prisma.city.findUnique({ where: { slug: "hyderabad" } });
  if (!hyderabad) {
    return NextResponse.json({ error: "City not seeded." }, { status: 500 });
  }

  const existing = await prisma.hospital.findFirst({
    where: { canonicalName: { equals: canonicalName.trim(), mode: "insensitive" } },
  });
  if (existing) {
    return NextResponse.json({ error: "Hospital already exists." }, { status: 409 });
  }

  const hospital = await prisma.hospital.create({
    data: {
      canonicalName: canonicalName.trim(),
      aliases: [canonicalName.trim()],
      cityId: hyderabad.id,
    },
  });

  return NextResponse.json({ id: hospital.id });
}
