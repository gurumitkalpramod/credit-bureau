import { prisma } from "@/lib/db/client";
import ApproveButton from "./ApproveButton";

export default async function PendingIncidentsPage() {
  const incidents = await prisma.incident.findMany({
    where: { status: "PENDING_REVIEW" },
    orderBy: { createdAt: "asc" },
    include: {
      distributor: { select: { name: true, phone: true, submissionCount: true } },
      hospital: { select: { canonicalName: true } },
    },
  });

  if (incidents.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        No pending incidents.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Pending Incidents ({incidents.length})</h1>
      {incidents.map((inc) => (
        <div key={inc.id} className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-medium">{inc.hospital.canonicalName}</div>
              <div className="text-sm text-gray-500">
                Submitted by {inc.distributor.name} ({inc.distributor.phone}) ·
                {inc.distributor.submissionCount} total submissions
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-red-600">₹{inc.amount.toLocaleString("en-IN")}</div>
              <div className="text-xs text-gray-400">{inc.daysOverdue} days overdue</div>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Invoice #{inc.invoiceNumber}
            {inc.chequeBounce && <span className="ml-2 text-red-500 font-medium">⚠ Cheque bounce</span>}
          </div>
          <div className="flex gap-2">
            <ApproveButton incidentId={inc.id} action="approve" />
            <ApproveButton incidentId={inc.id} action="reject" />
          </div>
        </div>
      ))}
    </div>
  );
}
