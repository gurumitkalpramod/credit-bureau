import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db/client";

async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("pharma_admin")?.value;
  if (!token) redirect("/admin/login");

  const session = await prisma.adminSession.findFirst({
    where: { token: `admin:${token}`, expiresAt: { gt: new Date() } },
  });
  if (!session) redirect("/admin/login");
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-red-700 text-white px-4 py-2 text-xs font-medium text-center">
        Admin Panel — not visible to distributors
      </div>
      <div className="max-w-4xl mx-auto px-4 py-6">
        <nav className="flex gap-4 mb-6 text-sm">
          <Link href="/admin" className="font-medium text-gray-700 hover:text-blue-600">Overview</Link>
          <Link href="/admin/pending" className="font-medium text-gray-700 hover:text-blue-600">Pending Incidents</Link>
          <Link href="/admin/disputes" className="font-medium text-gray-700 hover:text-blue-600">Disputes</Link>
          <Link href="/admin/hospitals" className="font-medium text-gray-700 hover:text-blue-600">Hospitals</Link>
        </nav>
        {children}
      </div>
    </div>
  );
}
