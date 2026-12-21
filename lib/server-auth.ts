import { NextRequest } from "next/server";
import { prisma } from "./db";
import { hashSessionToken, SESSION_COOKIE_NAME } from "./security";

export type ServerActor = {
  userId: string;
  companyId: string;
  email: string;
  name: string;
  role: "ADMIN" | "MANAGER" | "OPERATOR";
};

export async function requireServerActor(
  request: NextRequest,
): Promise<ServerActor | null> {
  const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(rawToken) },
    include: { user: true },
  });
  if (!session || session.expiresAt <= new Date() || !session.user.active) {
    return null;
  }
  return {
    userId: session.user.id,
    companyId: session.user.companyId,
    email: session.user.email,
    name: session.user.name,
    role: session.user.role,
  };
}
