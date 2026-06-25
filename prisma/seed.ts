import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Seed Hyderabad city
  const hyderabad = await prisma.city.upsert({
    where: { slug: "hyderabad" },
    update: {},
    create: { name: "Hyderabad", slug: "hyderabad" },
  });

  console.log("Seeded city:", hyderabad.name);

  // Seed some canonical hospital names (admin-curated list)
  const hospitals = [
    "Apollo Hospitals Jubilee Hills",
    "Yashoda Hospital Secunderabad",
    "Care Hospital Banjara Hills",
    "Kamineni Hospital LB Nagar",
    "KIMS Hospital Secunderabad",
    "Sunshine Hospital Gachibowli",
    "Continental Hospital Gachibowli",
    "Medicover Hospital Madhapur",
    "Rainbow Hospital Banjara Hills",
    "Gleneagles Hospital Lakdikapul",
  ];

  for (const name of hospitals) {
    await prisma.hospital.upsert({
      where: { gstNumber: name.toLowerCase().replace(/\s/g, "-") },
      update: {},
      create: {
        canonicalName: name,
        aliases: [name],
        gstNumber: name.toLowerCase().replace(/\s/g, "-"), // placeholder
        cityId: hyderabad.id,
      },
    });
  }

  console.log("Seeded", hospitals.length, "hospitals");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
