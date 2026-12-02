import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ACCESS_COOKIE, REFRESH_COOKIE, ACCESS_SECONDS, REFRESH_SECONDS, signAccess, verifyAccess } from "@/lib/auth-tokens";
import { homeForRole } from "@/lib/auth-routes";

export function hashRefresh(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function newRefresh() { return randomBytes(48).toString("base64url"); }

export async function issueSession(user: { id: string; role: Role; schoolId: string | null; mustChangePassword: boolean }) {
  const refresh = newRefresh();
  const session = await prisma.authSession.create({ data: {
    userId: user.id, refreshTokenHash: hashRefresh(refresh), expiresAt: new Date(Date.now() + REFRESH_SECONDS * 1000),
  } });
  return { access: await signAccess({ sub: user.id, sid: session.id, role: user.role, schoolId: user.schoolId, mustChangePassword: user.mustChangePassword }), refresh };
}

export async function setAuthCookies(access: string, refresh: string) {
  const jar = await cookies();
  const base = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
  jar.set(ACCESS_COOKIE, access, { ...base, maxAge: ACCESS_SECONDS });
  jar.set(REFRESH_COOKIE, refresh, { ...base, maxAge: REFRESH_SECONDS });
}

export async function clearAuthCookies() {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

export async function currentUser() {
  const claims = await verifyAccess((await cookies()).get(ACCESS_COOKIE)?.value);
  if (!claims) return null;
  const session = await prisma.authSession.findUnique({ where: { id: claims.sid }, include: { user: { include: { school: true } } } });
  if (!session || session.userId !== claims.sub || session.revokedAt || session.expiresAt <= new Date() || session.user.status !== "ACTIVE" ||
    session.user.role !== claims.role || session.user.schoolId !== claims.schoolId || session.user.mustChangePassword !== claims.mustChangePassword) return null;
  return session.user;
}

export async function requireRole(role: Role) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.mustChangePassword) redirect("/alterar-senha");
  if (user.role !== role) redirect(homeForRole(user.role));
  return user;
}

export { homeForRole } from "@/lib/auth-routes";
