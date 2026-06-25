import { prisma } from "@/lib/db/client";
import AddHospitalForm from "./AddHospitalForm";

export default async function HospitalsPage() {
  const hospitals = await prisma.hospital.findMany({
    orderBy: { canonicalName: "asc" },
    include: { _count: { select: { incidents: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Canonical Hospitals ({hospitals.length})</h1>

      <AddHospitalForm />

      <div className="space-y-2">
        {hospitals.map((h) => (
          <div key={h.id} className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center justify-between text-sm">
            <div>
              <div className="font-medium">{h.canonicalName}</div>
              {h.aliases.length > 1 && (
                <div className="text-xs text-gray-400 mt-0.5">
                  Aliases: {h.aliases.filter((a) => a !== h.canonicalName).join(", ")}
                </div>
              )}
            </div>
            <div className="text-gray-400 text-xs">{h._count.incidents} incidents</div>
          </div>
        ))}
      </div>
    </div>
  );
}
