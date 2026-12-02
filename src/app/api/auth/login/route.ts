import { compare } from "bcryptjs";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { homeForRole, issueSession, setAuthCookies } from "@/lib/auth";
import { noStore, sameOrigin } from "@/lib/auth-request";

const DUMMY_HASH = "$2b$12$syqQKqD6LzxBQN2bW5XKr.Gox48v83valYeoAVC9a7NKo7jkMMEfq";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Origem inválida." }, { status: 403, headers: noStore });
  let body: { identifier?: unknown; password?: unknown };
  try { body = await request.json(); } catch { return Response.json({ error: "Dados inválidos." }, { status: 400, headers: noStore }); }
  if (typeof body.identifier !== "string" || typeof body.password !== "string" || body.identifier.length > 254 || body.password.length > 1024) {
    return Response.json({ error: "Dados inválidos." }, { status: 400, headers: noStore });
  }
  const identifier = body.identifier.trim();
  if (!identifier || !body.password) return Response.json({ error: "Informe identificação e senha." }, { status: 400, headers: noStore });
  const key = createHash("sha256").update(identifier.toLowerCase()).digest("hex");
  const now = new Date();
  const attempt = await prisma.loginAttempt.findUnique({ where: { identifierHash: key } });
  if (attempt && attempt.failures >= 5 && now.getTime() - attempt.windowStart.getTime() < 15 * 60 * 1000) {
    return Response.json({ error: "Muitas tentativas. Aguarde 15 minutos." }, { status: 429, headers: noStore });
  }
  const user = identifier.includes("@")
    ? await prisma.user.findUnique({ where: { email: identifier.toLowerCase() } })
    : await prisma.user.findUnique({ where: { accessCode: identifier.toUpperCase() } });
  const valid = await compare(body.password, user?.passwordHash ?? DUMMY_HASH);
  if (!valid || user?.status !== "ACTIVE") {
    await prisma.loginAttempt.upsert({ where: { identifierHash: key }, create: { identifierHash: key, failures: 1, windowStart: now }, update: attempt && now.getTime() - attempt.windowStart.getTime() < 15 * 60 * 1000 ? { failures: { increment: 1 } } : { failures: 1, windowStart: now } });
    return Response.json({ error: "Identificação ou senha inválida." }, { status: 401, headers: noStore });
  }
  await prisma.loginAttempt.deleteMany({ where: { identifierHash: key } });
  const { access, refresh } = await issueSession(user);
  await setAuthCookies(access, refresh);
  return Response.json({ destination: user.mustChangePassword ? "/alterar-senha" : homeForRole(user.role) }, { headers: noStore });
}
