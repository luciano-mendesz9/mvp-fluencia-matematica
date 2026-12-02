import { prisma } from "@/lib/prisma";
import { body, globalStatus, headers, mutation, ownQuestion, questionFields, teacher, teacherError } from "@/lib/teacher-server";

type Context = { params: Promise<{ id: string }> };
export async function PUT(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await teacher();
    const { id } = await context.params;
    await ownQuestion(actor, id);
    const input = await body(request);
    const status = globalStatus(input.status);
    const question = questionFields(input.question);
    await prisma.$transaction(async tx => {
      await tx.globalQuestion.update({ where: { id }, data: { ...question, status } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: id, action: status === "PUBLISHED" ? "GLOBAL_QUESTION_PUBLISHED" : "GLOBAL_QUESTION_UPDATED" } });
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return teacherError(error); }
}
export async function DELETE(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await teacher();
    const { id } = await context.params;
    await ownQuestion(actor, id);
    await prisma.$transaction(async tx => {
      await tx.globalQuestion.update({ where: { id }, data: { deletedAt: new Date(), status: "DRAFT" } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: id, action: "GLOBAL_QUESTION_REMOVED" } });
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return teacherError(error); }
}
