import { prisma } from "@/lib/db/client";
import Link from "next/link";

export default async function AdminOverviewPage() {
  const [pending, disputes, distributors] = await Promise.all([
    prisma.incident.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.dispute.count({ where: { status: "PENDING" } }),
    prisma.distributor.count(),
  ]);

  const recentPayments = await prisma.payment.findMany({
    orderBy: { processedAt: "desc" },
    take: 5,
    include: { distributor: { select: { name: true, phone: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Overview</h1>

      <div className="grid grid-cols-3 gap-4">
        <Link href="/admin/pending" className="bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-300">
          <div className="text-2xl font-bold text-amber-600">{pending}</div>
          <div className="text-sm text-gray-500 mt-1">Pending Incidents</div>
        </Link>
        <Link href="/admin/disputes" className="bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-300">
          <div className="text-2xl font-bold text-red-600">{disputes}</div>
          <div className="text-sm text-gray-500 mt-1">Open Disputes</div>
        </Link>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="text-2xl font-bold text-gray-800">{distributors}</div>
          <div className="text-sm text-gray-500 mt-1">Total Distributors</div>
        </div>
      </div>

      {recentPayments.length > 0 && (
        <div>
          <h2 className="font-semibold text-gray-700 mb-3">Recent Payments</h2>
          <div className="space-y-2">
            {recentPayments.map((p) => (
              <div key={p.id} className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm flex justify-between">
                <div>
                  <span className="font-medium">{p.distributor.name}</span>
                  <span className="text-gray-400 ml-2">{p.distributor.phone}</span>
                </div>
                <div className="text-green-600 font-medium">₹{p.amount.toLocaleString("en-IN")}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
