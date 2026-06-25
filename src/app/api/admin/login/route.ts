import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const { password } = await req.json();

  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash) return NextResponse.json({ error: "Not configured." }, { status: 500 });

  const ok = await bcrypt.compare(password, hash);
  if (!ok) return NextResponse.json({ error: "Wrong password." }, { status: 401 });

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

  await prisma.adminSession.create({ data: { token: `admin:${token}`, expiresAt } });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("pharma_admin", token, {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    expires: expiresAt,
  });
  return res;
}
