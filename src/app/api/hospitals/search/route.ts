import { NextRequest, NextResponse } from "next/server";
import { getDistributorFromRequest } from "@/lib/auth/session";
import { canQuery } from "@/lib/membership/check";
import { searchHospitals } from "@/lib/hospitals/search";
import { prisma } from "@/lib/db/client";

export async function GET(req: NextRequest) {
  const distributorId = await getDistributorFromRequest();
  if (!distributorId) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const query = searchParams.get("q")?.trim();
  const cityId = searchParams.get("city");

  if (!query || query.length < 2) {
    return NextResponse.json({ error: "Query must be at least 2 characters." }, { status: 400 });
  }
  if (!cityId) {
    return NextResponse.json({ error: "City required." }, { status: 400 });
  }

  const paid = await canQuery(distributorId);
  const results = await searchHospitals(query, cityId);

  if (!paid) {
    // Teaser: show hospital name + incident count, hide details
    return NextResponse.json({
      paid: false,
      results: results.map((r) => ({
        id: r.id,
        canonicalName: r.canonicalName,
        incidentCount: r.incidentCount,
        // No amounts, no distributor info, no details
      })),
      upgradeUrl: "/membership",
    });
  }

  // Full results for paid members
  const detailed = await Promise.all(
    results.map(async (r) => {
      const incidents = await prisma.incident.findMany({
        where: { hospitalId: r.id, status: { in: ["ACTIVE", "CONTESTED", "RESOLVED_PAID", "RESOLVED_PARTIAL"] } },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          amount: true,
          invoiceNumber: true,
          daysOverdue: true,
          chequeBounce: true,
          status: true,
          createdAt: true,
          disputes: { select: { status: true, hospitalResponse: true } },
        },
      });
      return { ...r, incidents };
    })
  );

  return NextResponse.json({ paid: true, results: detailed });
}
