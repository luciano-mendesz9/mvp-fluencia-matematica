import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { clearAuthCookies, hashRefresh } from "@/lib/auth";
import { REFRESH_COOKIE } from "@/lib/auth-tokens";
import { noStore, sameOrigin } from "@/lib/auth-request";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Origem inválida." }, { status: 403, headers: noStore });
  const token = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (token) await prisma.authSession.updateMany({ where: { refreshTokenHash: hashRefresh(token), revokedAt: null }, data: { revokedAt: new Date() } });
  await clearAuthCookies();
  return Response.json({ ok: true }, { headers: noStore });
}
