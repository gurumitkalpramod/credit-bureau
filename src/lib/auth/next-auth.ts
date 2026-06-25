import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/db/client";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;

      // Upsert distributor by email — creates a FREE account on first Google login
      await prisma.distributor.upsert({
        where: { email: user.email },
        update: { name: user.name ?? undefined },
        create: {
          email: user.email,
          name: user.name ?? user.email.split("@")[0],
          phone: "",          // empty until they add it
          cityId: await getDefaultCityId(),
        },
      });
      return true;
    },
    async session({ session }) {
      if (session.user?.email) {
        const distributor = await prisma.distributor.findUnique({
          where: { email: session.user.email },
          select: { id: true, membershipStatus: true, name: true },
        });
        if (distributor) {
          session.user.distributorId = distributor.id;
          session.user.membershipStatus = distributor.membershipStatus;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
});

async function getDefaultCityId() {
  const city = await prisma.city.findUnique({ where: { slug: "hyderabad" } });
  return city?.id ?? "";
}
