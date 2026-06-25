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

  const { incidentId, action } = await req.json();

  if (action === "approve") {
    await transitionIncident(incidentId, "ACTIVE");

    // Auto-trust distributor if they now have 3+ approved incidents
    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
      select: { distributorId: true },
    });
    if (incident) {
      const approvedCount = await prisma.incident.count({
        where: { distributorId: incident.distributorId, status: "ACTIVE" },
      });
      if (approvedCount >= 3) {
        await prisma.distributor.update({
          where: { id: incident.distributorId },
          data: { accountTrusted: true },
        });
      }
    }
  } else if (action === "reject") {
    await transitionIncident(incidentId, "ARCHIVED");
  } else {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
