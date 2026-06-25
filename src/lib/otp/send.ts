import { prisma } from "@/lib/db/client";

const OTP_WINDOW_MINUTES = 10;
const MAX_ATTEMPTS_PER_HOUR = 5;

export async function sendOtp(phone: string): Promise<{ ok: boolean; error?: string }> {
  // Rate limit: 5 OTPs per hour per phone
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentCount = await prisma.otpCode.count({
    where: { phone, createdAt: { gte: oneHourAgo } },
  });
  if (recentCount >= MAX_ATTEMPTS_PER_HOUR) {
    return { ok: false, error: "Too many OTP requests. Try again in an hour." };
  }

  // Invalidate any existing unused OTPs for this phone
  await prisma.otpCode.updateMany({
    where: { phone, usedAt: null },
    data: { usedAt: new Date() },
  });

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + OTP_WINDOW_MINUTES * 60 * 1000);

  await prisma.otpCode.create({ data: { phone, code, expiresAt } });

  if (process.env.NODE_ENV === "development") {
    console.log(`[DEV] OTP for ${phone}: ${code}`);
    return { ok: true };
  }

  const res = await fetch("https://api.msg91.com/api/v5/otp", {
    method: "POST",
    headers: { "Content-Type": "application/json", authkey: process.env.MSG91_AUTH_KEY! },
    body: JSON.stringify({
      template_id: process.env.MSG91_TEMPLATE_ID,
      mobile: `91${phone}`,
      otp: code,
    }),
  });

  if (!res.ok) {
    return { ok: false, error: "Failed to send OTP. Try again." };
  }
  return { ok: true };
}

export async function verifyOtp(
  phone: string,
  code: string
): Promise<{ ok: boolean; error?: string }> {
  const MAX_ATTEMPTS = 3;

  const record = await prisma.otpCode.findFirst({
    where: { phone, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });

  if (!record) {
    return { ok: false, error: "OTP expired or not found. Request a new one." };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    return { ok: false, error: "Too many wrong attempts. Request a new OTP." };
  }

  if (record.code !== code) {
    await prisma.otpCode.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    const remaining = MAX_ATTEMPTS - record.attempts - 1;
    return { ok: false, error: `Wrong code. ${remaining} attempt(s) left.` };
  }

  await prisma.otpCode.update({ where: { id: record.id }, data: { usedAt: new Date() } });
  return { ok: true };
}
