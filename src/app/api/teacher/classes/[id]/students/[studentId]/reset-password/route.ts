import { prisma } from "@/lib/prisma";
import { initialHash } from "@/lib/coordination-server";
import { ApiError, assignedClass, headers, mutation, teacher, teacherError, uuid } from "@/lib/teacher-server";

type Context = { params: Promise<{ id: string; studentId: string }> };
export async function POST(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await teacher();
    const { id, studentId } = await context.params;
    await assignedClass(actor, id);
    if (!uuid(studentId)) throw new ApiError(400, "Aluno inválido.");
    const student = await prisma.user.findFirst({ where: { id: studentId, classId: id, schoolId: actor.schoolId!, role: "STUDENT", status: "ACTIVE", deletedAt: null }, select: { id: true } });
    if (!student) throw new ApiError(404, "Aluno ativo não encontrado nesta turma.");
    const passwordHash = await initialHash();
    await prisma.$transaction(async tx => {
      await tx.user.update({ where: { id: studentId }, data: { passwordHash, mustChangePassword: true } });
      await tx.authSession.updateMany({ where: { userId: studentId, revokedAt: null }, data: { revokedAt: new Date() } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: studentId, action: "TEACHER_STUDENT_PASSWORD_RESET" } });
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return teacherError(error); }
}
