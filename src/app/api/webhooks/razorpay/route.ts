import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  // Verify webhook signature
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");

  if (signature !== expected) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  const event = JSON.parse(body);
  if (event.event !== "payment.captured") {
    return NextResponse.json({ ok: true }); // Ignore other events
  }

  const payment = event.payload.payment.entity;
  const razorpayPaymentId: string = payment.id;
  const distributorId: string = payment.notes?.distributorId;

  if (!distributorId) {
    return NextResponse.json({ error: "Missing distributorId in notes." }, { status: 400 });
  }

  // Idempotency check — do nothing if already processed
  const existing = await prisma.payment.findUnique({ where: { razorpayPaymentId } });
  if (existing) {
    return NextResponse.json({ ok: true, idempotent: true });
  }

  const amount = payment.amount / 100; // Razorpay sends paise

  // Record payment + activate membership (1 year)
  await prisma.$transaction([
    prisma.payment.create({ data: { razorpayPaymentId, distributorId, amount } }),
    prisma.distributor.update({
      where: { id: distributorId },
      data: {
        membershipStatus: "ACTIVE",
        membershipExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
