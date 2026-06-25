import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/client";
import { transitionIncident } from "@/lib/incidents/state-machine";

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

  const { disputeId, incidentId, action } = await req.json();

  if (action === "verify") {
    // Hospital's dispute verified — restore incident to ACTIVE
    await prisma.$transaction([
      prisma.dispute.update({
        where: { id: disputeId },
        data: { status: "VERIFIED", verifiedAt: new Date() },
      }),
      prisma.incident.update({
        where: { id: incidentId },
        data: { status: "ACTIVE" },
      }),
    ]);
  } else if (action === "reject") {
    // Dispute rejected — incident stays CONTESTED (or transition back to ACTIVE via state machine)
    await prisma.$transaction([
      prisma.dispute.update({
        where: { id: disputeId },
        data: { status: "REJECTED", verifiedAt: new Date() },
      }),
    ]);
    await transitionIncident(incidentId, "ACTIVE");
  } else {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
