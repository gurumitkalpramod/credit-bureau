import { NextRequest, NextResponse } from "next/server";
import { sendOtp } from "@/lib/otp/send";

export async function POST(req: NextRequest) {
  const { phone } = await req.json();

  if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
    return NextResponse.json({ error: "Invalid Indian phone number." }, { status: 400 });
  }

  const result = await sendOtp(phone);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 429 });
  }

  return NextResponse.json({ ok: true });
}
