import { prisma } from "@/lib/db/client";
import { MembershipStatus } from "@prisma/client";

export async function canQuery(distributorId: string): Promise<boolean> {
  const d = await prisma.distributor.findUnique({
    where: { id: distributorId },
    select: { membershipStatus: true, membershipExpiresAt: true },
  });
  if (!d) return false;
  if (d.membershipStatus !== MembershipStatus.ACTIVE) return false;
  if (d.membershipExpiresAt && d.membershipExpiresAt < new Date()) return false;
  return true;
}

export async function canSubmit(_distributorId: string): Promise<boolean> {
  return true; // submission is always free
}

export async function checkDailyLimit(distributorId: string): Promise<{ ok: boolean; remaining: number }> {
  const MAX_PER_DAY = 5;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const log = await prisma.submissionLog.findUnique({
    where: { distributorId_date: { distributorId, date: today } },
  });

  const count = log?.count ?? 0;
  if (count >= MAX_PER_DAY) return { ok: false, remaining: 0 };
  return { ok: true, remaining: MAX_PER_DAY - count };
}

export async function incrementDailyCount(distributorId: string): Promise<void> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await prisma.submissionLog.upsert({
    where: { distributorId_date: { distributorId, date: today } },
    update: { count: { increment: 1 } },
    create: { distributorId, date: today, count: 1 },
  });
}
