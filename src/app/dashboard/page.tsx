import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db/client";

async function getDistributor() {
  const cookieStore = await cookies();
  const token = cookieStore.get("pharma_session")?.value;
  if (!token) return null;

  const session = await prisma.adminSession.findFirst({
    where: { expiresAt: { gt: new Date() } },
  });
  if (!session) return null;

  const parts = session.token.split(":");
  if (parts.length !== 3 || parts[2] !== token) return null;

  return prisma.distributor.findUnique({
    where: { id: parts[1] },
    include: { city: true, incidents: { orderBy: { createdAt: "desc" }, take: 5 } },
  });
}

export default async function DashboardPage() {
  const distributor = await getDistributor();
  if (!distributor) redirect("/login");

  const isPaid = distributor.membershipStatus === "ACTIVE";

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{distributor.name}</h1>
            <p className="text-gray-500 text-sm">{distributor.phone} · {distributor.city.name}</p>
          </div>
          <span className={`text-xs px-3 py-1 rounded-full font-medium ${isPaid ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
            {isPaid ? "Member" : "Free"}
          </span>
        </div>

        {!isPaid && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <p className="text-sm font-medium text-amber-800">
              You can submit incidents but cannot view full search results.
            </p>
            <Link href="/membership" className="text-blue-600 underline text-sm font-medium mt-1 inline-block">
              Upgrade for ₹3,000/year →
            </Link>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Link href="/search" className="bg-blue-600 text-white rounded-xl p-5 hover:bg-blue-700 transition-colors">
            <div className="text-lg font-bold">Search</div>
            <div className="text-blue-100 text-sm">Find hospital payment history</div>
          </Link>
          <Link href="/submit" className="bg-white border-2 border-gray-200 rounded-xl p-5 hover:border-gray-300 transition-colors">
            <div className="text-lg font-bold">Report</div>
            <div className="text-gray-500 text-sm">Submit a payment incident</div>
          </Link>
        </div>

        {distributor.incidents.length > 0 && (
          <div>
            <h2 className="font-semibold text-gray-700 mb-3">Your Recent Reports</h2>
            <div className="space-y-2">
              {distributor.incidents.map((inc) => (
                <div key={inc.id} className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">₹{inc.amount.toLocaleString("en-IN")}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${inc.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                      {inc.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="text-gray-500 mt-0.5">Invoice #{inc.invoiceNumber} · {inc.daysOverdue} days overdue</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
