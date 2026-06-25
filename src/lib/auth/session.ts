import { cookies } from "next/headers";
import { prisma } from "@/lib/db/client";
import { randomBytes } from "crypto";

const SESSION_COOKIE = "pharma_session";
const SESSION_DAYS = 30;

export async function createSession(distributorId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  // Store token hash in a simple sessions table (reuse AdminSession model for distributors too)
  // For distributors we embed distributorId in a signed token via JWT-lite approach
  // Simple: store token -> distributorId mapping in a KV via Prisma
  // Using AdminSession table with token = `dist:${distributorId}:${token}`
  await prisma.adminSession.create({
    data: { token: `dist:${distributorId}:${token}`, expiresAt },
  });

  return token;
}

export async function getDistributorFromRequest(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.adminSession.findFirst({
    where: {
      token: { startsWith: `dist:` },
      expiresAt: { gt: new Date() },
    },
  });

  if (!session) return null;

  // Parse distributorId from token
  const parts = session.token.split(":");
  if (parts.length !== 3 || parts[2] !== token) return null;
  return parts[1];
}

export function SESSION_COOKIE_NAME() {
  return SESSION_COOKIE;
}
