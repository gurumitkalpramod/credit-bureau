import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { transitionIncident } from "@/lib/incidents/state-machine";
import { IncidentStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
  const { incidentId, submittedByPhone, hospitalGst, hospitalResponse } = await req.json();

  if (!incidentId || !submittedByPhone || !hospitalGst || !hospitalResponse) {
    return NextResponse.json({ error: "All fields required." }, { status: 400 });
  }

  const incident = await prisma.incident.findUnique({ where: { id: incidentId } });
  if (!incident) return NextResponse.json({ error: "Incident not found." }, { status: 404 });
  if (incident.status !== IncidentStatus.ACTIVE) {
    return NextResponse.json({ error: "Incident is not open for dispute." }, { status: 422 });
  }

  const dispute = await prisma.dispute.create({
    data: { incidentId, submittedByPhone, hospitalGst, hospitalResponse },
  });

  // Transition incident to CONTESTED
  await transitionIncident(incidentId, IncidentStatus.CONTESTED);

  return NextResponse.json({ ok: true, disputeId: dispute.id });
}
