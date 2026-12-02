import { currentUser } from "@/lib/auth";
import { noStore, sameOrigin } from "@/lib/auth-request";
import { isValidAvatar } from "@/lib/avatar-options";
import { prisma } from "@/lib/prisma";

export async function PUT(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Origem inválida." }, { status: 403, headers: noStore });
  const user = await currentUser();
  if (!user || user.role !== "STUDENT" || user.mustChangePassword) return Response.json({ error: "Acesso negado." }, { status: 403, headers: noStore });
  let input: unknown;
  try { input = await request.json(); } catch { return Response.json({ error: "JSON inválido." }, { status: 400, headers: noStore }); }
  if (!isValidAvatar(input)) return Response.json({ error: "Avatar inválido." }, { status: 400, headers: noStore });
  await prisma.user.update({ where: { id: user.id }, data: { avatar: input } });
  return Response.json({ ok: true }, { headers: noStore });
}
