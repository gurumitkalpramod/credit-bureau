import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { getDistributorFromRequest } from "@/lib/auth/session";
import { checkDailyLimit, incrementDailyCount } from "@/lib/membership/check";
import { IncidentStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
  const distributorId = await getDistributorFromRequest();
  if (!distributorId) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const limit = await checkDailyLimit(distributorId);
  if (!limit.ok) {
    return NextResponse.json({ error: "Daily submission limit reached (5/day)." }, { status: 429 });
  }

  const { hospitalName, hospitalId, amount, invoiceNumber, daysOverdue, chequeBounce, cityId } =
    await req.json();

  if (!amount || !invoiceNumber || !daysOverdue || !cityId) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  const distributor = await prisma.distributor.findUnique({ where: { id: distributorId } });
  if (!distributor) return NextResponse.json({ error: "Account not found." }, { status: 404 });

  // Resolve or queue hospital
  let resolvedHospitalId = hospitalId;
  if (!resolvedHospitalId && hospitalName) {
    // New hospital name — create with admin review flag
    const hospital = await prisma.hospital.create({
      data: { canonicalName: hospitalName, cityId, aliases: [hospitalName] },
    });
    resolvedHospitalId = hospital.id;
  }

  if (!resolvedHospitalId) {
    return NextResponse.json({ error: "Hospital name required." }, { status: 400 });
  }

  // New unverified accounts go to PENDING_REVIEW; trusted accounts go straight to ACTIVE
  const status: IncidentStatus = distributor.accountTrusted
    ? IncidentStatus.ACTIVE
    : IncidentStatus.PENDING_REVIEW;

  const incident = await prisma.incident.create({
    data: {
      distributorId,
      hospitalId: resolvedHospitalId,
      cityId,
      amount: parseFloat(amount),
      invoiceNumber,
      daysOverdue: parseInt(daysOverdue),
      chequeBounce: Boolean(chequeBounce),
      status,
    },
  });

  // Increment submission count; mark trusted after 3 approved submissions
  const newCount = distributor.submissionCount + 1;
  await prisma.distributor.update({
    where: { id: distributorId },
    data: {
      submissionCount: newCount,
      accountTrusted: newCount >= 3 ? true : distributor.accountTrusted,
    },
  });

  await incrementDailyCount(distributorId);

  return NextResponse.json({ ok: true, incidentId: incident.id, status });
}
