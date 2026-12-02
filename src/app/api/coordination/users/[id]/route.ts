import { prisma } from "@/lib/prisma";
import { audit, body, coordinator, email, ensureAnotherCoordinator, errorResponse, headers, mutation, name, status, studentClass, uuid, ApiError } from "@/lib/coordination-server";

type Context = { params: Promise<{ id: string }> };
export async function PUT(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await coordinator();
    const { id } = await context.params;
    if (!uuid(id)) throw new ApiError(400, "Usuário inválido.");
    const current = await prisma.user.findFirst({ where: { id, schoolId: actor.schoolId!, deletedAt: null, role: { in: ["COORDINATOR", "TEACHER", "STUDENT"] } } });
    if (!current) throw new ApiError(404, "Usuário não encontrado.");
    const input = await body(request);
    if (input.role !== current.role) throw new ApiError(400, "Não é possível alterar o perfil de um usuário.");
    const nextStatus = status(input.status);
    if (current.id === actor.id && nextStatus === "INACTIVE") throw new ApiError(409, "Você não pode inativar sua própria conta.");
    if (current.role === "COORDINATOR" && current.status === "ACTIVE" && nextStatus === "INACTIVE") await ensureAnotherCoordinator(actor.schoolId!, id);
    const firstName = name(input.firstName, "Nome");
    const lastName = name(input.lastName, "Sobrenome");
    const userEmail = current.role === "STUDENT" ? null : email(input.email);
    const classId = current.role === "STUDENT" ? await studentClass(actor.schoolId!, input.classId) : null;
    await prisma.$transaction(async tx => {
      await tx.user.update({ where: { id }, data: { firstName, lastName, status: nextStatus, email: userEmail, classId } });
      if (nextStatus === "INACTIVE") await tx.authSession.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
      await audit(tx, actor.schoolId!, actor.id, id, "USER_UPDATED");
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return errorResponse(error); }
}

export async function DELETE(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await coordinator();
    const { id } = await context.params;
    if (!uuid(id)) throw new ApiError(400, "Usuário inválido.");
    if (id === actor.id) throw new ApiError(409, "Você não pode remover sua própria conta.");
    const current = await prisma.user.findFirst({ where: { id, schoolId: actor.schoolId!, deletedAt: null, role: { in: ["COORDINATOR", "TEACHER", "STUDENT"] } } });
    if (!current) throw new ApiError(404, "Usuário não encontrado.");
    if (current.role === "COORDINATOR" && current.status === "ACTIVE") await ensureAnotherCoordinator(actor.schoolId!, id);
    await prisma.$transaction(async tx => {
      await tx.user.update({ where: { id }, data: { deletedAt: new Date(), status: "INACTIVE", classId: null } });
      await tx.classTeacher.deleteMany({ where: { teacherId: id } });
      await tx.authSession.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
      await audit(tx, actor.schoolId!, actor.id, id, "USER_REMOVED");
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return errorResponse(error); }
}
