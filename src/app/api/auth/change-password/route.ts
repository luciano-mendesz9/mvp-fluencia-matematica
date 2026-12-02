import { compare, hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { clearAuthCookies, currentUser } from "@/lib/auth";
import { noStore, sameOrigin } from "@/lib/auth-request";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Origem inválida." }, { status: 403, headers: noStore });
  const user = await currentUser();
  if (!user) return Response.json({ error: "Sessão expirada." }, { status: 401, headers: noStore });
  let body: { currentPassword?: unknown; newPassword?: unknown };
  try { body = await request.json(); } catch { return Response.json({ error: "Dados inválidos." }, { status: 400, headers: noStore }); }
  if (typeof body.currentPassword !== "string" || typeof body.newPassword !== "string" || body.newPassword.length < 10 || body.newPassword.length > 72 || body.currentPassword.length > 1024) {
    return Response.json({ error: "A nova senha precisa ter entre 10 e 72 caracteres." }, { status: 400, headers: noStore });
  }
  if (!await compare(body.currentPassword, user.passwordHash)) return Response.json({ error: "Senha atual incorreta." }, { status: 400, headers: noStore });
  if (body.currentPassword === body.newPassword) return Response.json({ error: "Escolha uma senha diferente da atual." }, { status: 400, headers: noStore });
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hash(body.newPassword, 12), mustChangePassword: false } }),
    prisma.authSession.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
  await clearAuthCookies();
  return Response.json({ ok: true }, { headers: noStore });
}
