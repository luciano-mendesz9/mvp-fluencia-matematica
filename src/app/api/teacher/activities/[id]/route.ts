import { prisma } from "@/lib/prisma";
import { ApiError, body, headers, mutation, ownActivity, teacher, teacherError } from "@/lib/teacher-server";

type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await teacher();
    const { id } = await context.params;
    const activity = await ownActivity(actor, id);
    if (activity.archivedAt) throw new ApiError(409, "Atividade arquivada não pode ser reaberta.");
    const input = await body(request);
    if (input.status !== "OPEN" && input.status !== "CLOSED") throw new ApiError(400, "Situação da atividade inválida.");
    await prisma.$transaction(async tx => {
      await tx.activity.update({ where: { id }, data: { status: input.status as "OPEN" | "CLOSED", manualOverride: input.status as "OPEN" | "CLOSED" } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: id, action: input.status === "OPEN" ? "ACTIVITY_OPENED" : "ACTIVITY_CLOSED" } });
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return teacherError(error); }
}

export async function DELETE(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await teacher();
    const { id } = await context.params;
    await ownActivity(actor, id);
    const archived = await prisma.$transaction(async tx => {
      const answered = await tx.activitySubmission.count({ where: { activityId: id } });
      if (answered) {
        await tx.activity.update({ where: { id }, data: { archivedAt: new Date(), status: "CLOSED", manualOverride: "CLOSED" } });
      } else {
        await tx.activityQuestion.deleteMany({ where: { activityId: id } });
        await tx.activity.delete({ where: { id } });
      }
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: id, action: answered ? "ACTIVITY_ARCHIVED" : "ACTIVITY_DELETED" } });
      return !!answered;
    });
    return Response.json({ archived }, { headers });
  } catch (error) { return teacherError(error); }
}
