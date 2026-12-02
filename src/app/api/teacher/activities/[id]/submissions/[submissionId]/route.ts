import { prisma } from "@/lib/prisma";
import { ApiError, body, headers, mutation, ownActivity, teacher, teacherError, uuid } from "@/lib/teacher-server";

type Context = { params: Promise<{ id: string; submissionId: string }> };
export async function PATCH(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await teacher();
    const { id, submissionId } = await context.params;
    await ownActivity(actor, id);
    if (!uuid(submissionId)) throw new ApiError(400, "Resposta inválida.");
    const input = await body(request);
    if (!uuid(input.questionId) || typeof input.manualGrade !== "boolean" || (input.feedback !== undefined && (typeof input.feedback !== "string" || input.feedback.length > 1000))) throw new ApiError(400, "Correção inválida.");
    const answer = await prisma.activityAnswer.findFirst({ where: { submissionId, questionId: input.questionId, submission: { activityId: id }, question: { activityId: id, type: "SUBJECTIVE" } }, select: { submissionId: true, questionId: true } });
    if (!answer) throw new ApiError(404, "Resposta subjetiva não encontrada.");
    await prisma.$transaction(async tx => {
      await tx.activityAnswer.update({ where: { submissionId_questionId: { submissionId, questionId: input.questionId as string } }, data: { manualGrade: input.manualGrade as boolean, feedback: typeof input.feedback === "string" ? input.feedback.trim() : null, reviewedById: actor.id, reviewedAt: new Date() } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: submissionId, action: "SUBJECTIVE_GRADED" } });
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return teacherError(error); }
}
