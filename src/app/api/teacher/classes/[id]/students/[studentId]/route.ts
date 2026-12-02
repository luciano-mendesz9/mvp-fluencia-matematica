import { prisma } from "@/lib/prisma";
import { ApiError, assignedClass, body, headers, mutation, studentFields, teacher, teacherError, uuid } from "@/lib/teacher-server";

type Context = { params: Promise<{ id: string; studentId: string }> };
async function target(classId: string, studentId: string, schoolId: string) {
  if (!uuid(studentId)) throw new ApiError(400, "Aluno inválido.");
  const item = await prisma.user.findFirst({ where: { id: studentId, classId, schoolId, role: "STUDENT", deletedAt: null }, select: { id: true, status: true } });
  if (!item) throw new ApiError(404, "Aluno não encontrado nesta turma.");
  return item;
}
export async function PUT(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await teacher();
    const { id, studentId } = await context.params;
    await assignedClass(actor, id);
    const current = await target(id, studentId, actor.schoolId!);
    const fields = studentFields(await body(request));
    await prisma.$transaction(async tx => {
      await tx.user.update({ where: { id: studentId }, data: fields });
      if (current.status === "ACTIVE" && fields.status === "INACTIVE") await tx.authSession.updateMany({ where: { userId: studentId, revokedAt: null }, data: { revokedAt: new Date() } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: studentId, action: "TEACHER_STUDENT_UPDATED" } });
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return teacherError(error); }
}
export async function DELETE(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await teacher();
    const { id, studentId } = await context.params;
    await assignedClass(actor, id);
    await target(id, studentId, actor.schoolId!);
    const history = await prisma.activitySubmission.count({ where: { studentId } });
    if (history) throw new ApiError(409, "Este aluno possui respostas. Inative-o para preservar o histórico.");
    await prisma.$transaction(async tx => {
      await tx.user.update({ where: { id: studentId }, data: { deletedAt: new Date(), status: "INACTIVE", classId: null } });
      await tx.authSession.updateMany({ where: { userId: studentId, revokedAt: null }, data: { revokedAt: new Date() } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: studentId, action: "TEACHER_STUDENT_REMOVED" } });
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return teacherError(error); }
}
