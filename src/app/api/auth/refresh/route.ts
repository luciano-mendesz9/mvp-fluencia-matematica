import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { clearAuthCookies, hashRefresh, newRefresh, setAuthCookies } from "@/lib/auth";
import { REFRESH_COOKIE, signAccess } from "@/lib/auth-tokens";
import { noStore, sameOrigin } from "@/lib/auth-request";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Origem inválida." }, { status: 403, headers: noStore });
  const token = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (!token) return Response.json({ error: "Sessão expirada." }, { status: 401, headers: noStore });
  const hash = hashRefresh(token);
  const session = await prisma.authSession.findUnique({ where: { refreshTokenHash: hash }, include: { user: true } });
  if (!session || session.revokedAt || session.expiresAt <= new Date() || session.user.status !== "ACTIVE") {
    await clearAuthCookies();
    return Response.json({ error: "Sessão expirada." }, { status: 401, headers: noStore });
  }
  const nextRefresh = newRefresh();
  const rotated = await prisma.authSession.updateMany({ where: { id: session.id, refreshTokenHash: hash, revokedAt: null }, data: { refreshTokenHash: hashRefresh(nextRefresh) } });
  if (rotated.count !== 1) {
    await clearAuthCookies();
    return Response.json({ error: "Sessão expirada." }, { status: 401, headers: noStore });
  }
  const user = session.user;
  const access = await signAccess({ sub: user.id, sid: session.id, role: user.role, schoolId: user.schoolId, mustChangePassword: user.mustChangePassword });
  await setAuthCookies(access, nextRefresh);
  return Response.json({ ok: true }, { headers: noStore });
}
