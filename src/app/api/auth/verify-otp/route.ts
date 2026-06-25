import { NextRequest, NextResponse } from "next/server";
import { verifyOtp } from "@/lib/otp/send";
import { prisma } from "@/lib/db/client";
import { createSession, SESSION_COOKIE_NAME } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  const { phone, code, name, cityId } = await req.json();

  if (!phone || !code) {
    return NextResponse.json({ error: "Phone and code required." }, { status: 400 });
  }

  const result = await verifyOtp(phone, code);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  // Get or create distributor
  let distributor = await prisma.distributor.findUnique({ where: { phone } });
  if (!distributor) {
    if (!name || !cityId) {
      return NextResponse.json(
        { error: "Name and city required for new account.", needsProfile: true },
        { status: 422 }
      );
    }
    distributor = await prisma.distributor.create({
      data: { phone, name, cityId },
    });
  }

  const token = await createSession(distributor.id);

  const response = NextResponse.json({ ok: true, distributor: { id: distributor.id, name: distributor.name } });
  response.cookies.set(SESSION_COOKIE_NAME(), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60,
    path: "/",
  });

  return response;
}
