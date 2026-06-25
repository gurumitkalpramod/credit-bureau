import { prisma } from "@/lib/db/client";
import DisputeActionButton from "./DisputeActionButton";

export default async function DisputesPage() {
  const disputes = await prisma.dispute.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    include: {
      incident: {
        include: {
          hospital: { select: { canonicalName: true } },
          distributor: { select: { name: true, phone: true } },
        },
      },
    },
  });

  if (disputes.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        No open disputes.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Open Disputes ({disputes.length})</h1>
      {disputes.map((d) => (
        <div key={d.id} className="bg-white border border-orange-200 rounded-xl p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-medium">{d.incident.hospital.canonicalName}</div>
              <div className="text-sm text-gray-500">
                GST on file: {d.hospitalGst} · Submitted by {d.incident.distributor.name}
              </div>
            </div>
            <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded font-medium">CONTESTED</span>
          </div>

          <div className="bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-700">
            <div className="font-medium text-xs text-gray-400 mb-1">Hospital&apos;s response:</div>
            {d.hospitalResponse}
          </div>

          <div className="text-xs text-gray-400">
            Incident: ₹{d.incident.amount.toLocaleString("en-IN")} · Invoice #{d.incident.invoiceNumber} · {d.incident.daysOverdue} days overdue
          </div>

          <div className="flex gap-2">
            <DisputeActionButton disputeId={d.id} incidentId={d.incidentId} action="verify" />
            <DisputeActionButton disputeId={d.id} incidentId={d.incidentId} action="reject" />
          </div>
        </div>
      ))}
    </div>
  );
}
