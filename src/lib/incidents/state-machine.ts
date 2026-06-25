import { IncidentStatus } from "@prisma/client";
import { prisma } from "@/lib/db/client";

// Valid transitions: from -> allowed next states
const TRANSITIONS: Record<IncidentStatus, IncidentStatus[]> = {
  PENDING_REVIEW: [IncidentStatus.ACTIVE],
  ACTIVE: [IncidentStatus.CONTESTED, IncidentStatus.ARCHIVED],
  CONTESTED: [IncidentStatus.ACTIVE, IncidentStatus.RESOLVED_PAID, IncidentStatus.RESOLVED_PARTIAL],
  RESOLVED_PAID: [IncidentStatus.ARCHIVED],
  RESOLVED_PARTIAL: [IncidentStatus.ARCHIVED],
  ARCHIVED: [],
};

export async function transitionIncident(
  incidentId: string,
  nextStatus: IncidentStatus
): Promise<{ ok: boolean; error?: string }> {
  const incident = await prisma.incident.findUnique({ where: { id: incidentId } });
  if (!incident) return { ok: false, error: "Incident not found." };

  const allowed = TRANSITIONS[incident.status];
  if (!allowed.includes(nextStatus)) {
    return {
      ok: false,
      error: `Cannot transition from ${incident.status} to ${nextStatus}.`,
    };
  }

  await prisma.incident.update({ where: { id: incidentId }, data: { status: nextStatus } });
  return { ok: true };
}
