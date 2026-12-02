import { prisma } from "@/lib/prisma";
import { ApiError, audit, coordinator, errorResponse, headers, initialHash, mutation, uuid } from "@/lib/coordination-server";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await coordinator();
    const { id } = await context.params;
    if (!uuid(id)) throw new ApiError(400, "Usuário inválido.");

    const target = await prisma.user.findFirst({
      where: { id, schoolId: actor.schoolId!, deletedAt: null, role: { in: ["COORDINATOR", "TEACHER", "STUDENT"] } },
      select: { id: true },
    });
    if (!target) throw new ApiError(404, "Usuário não encontrado nesta escola.");

    const passwordHash = await initialHash();
    await prisma.$transaction(async tx => {
      await tx.user.update({ where: { id }, data: { passwordHash, mustChangePassword: true } });
      await tx.authSession.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
      await audit(tx, actor.schoolId!, actor.id, id, "USER_PASSWORD_RESET");
    });
    return Response.json({ ok: true, signedOut: actor.id === id }, { headers });
  } catch (error) { return errorResponse(error); }
}
