import { prisma } from "@/lib/db/client";

export async function searchHospitals(query: string, cityId: string) {
  // pg_trgm similarity search via raw SQL
  // Requires: CREATE EXTENSION pg_trgm;
  //           CREATE INDEX ON hospitals USING GIN (canonical_name gin_trgm_ops);
  const results = await prisma.$queryRaw<
    Array<{ id: string; canonical_name: string; city_id: string; incident_count: bigint; similarity: number }>
  >`
    SELECT
      h.id,
      h."canonicalName" as canonical_name,
      h."cityId" as city_id,
      COUNT(i.id) as incident_count,
      similarity(h."canonicalName", ${query}) as similarity
    FROM "Hospital" h
    LEFT JOIN "Incident" i ON i."hospitalId" = h.id AND i.status = 'ACTIVE'
    WHERE h."cityId" = ${cityId}
      AND similarity(h."canonicalName", ${query}) > 0.2
    GROUP BY h.id, h."canonicalName", h."cityId"
    ORDER BY similarity DESC
    LIMIT 20
  `;

  return results.map((r) => ({
    id: r.id,
    canonicalName: r.canonical_name,
    cityId: r.city_id,
    incidentCount: Number(r.incident_count),
    similarity: r.similarity,
  }));
}
