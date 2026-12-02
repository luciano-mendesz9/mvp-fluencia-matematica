import { prisma } from "@/lib/prisma";
import { ApiError, activityFields, assignedClass, body, headers, mutation, teacher, teacherError } from "@/lib/teacher-server";

export async function POST(request: Request) {
  try {
    mutation(request);
    const actor = await teacher();
    const input = activityFields(await body(request));
    await assignedClass(actor, input.classId, true);
    const sourceIds = [...new Set(input.questions.map(item => item.sourceGlobalId).filter((id): id is string => !!id))];
    if (sourceIds.length) {
      const visible = await prisma.globalQuestion.count({ where: { id: { in: sourceIds }, status: "PUBLISHED", deletedAt: null } });
      if (visible !== sourceIds.length) throw new ApiError(400, "Uma questão do banco global não está publicada.");
    }
    const item = await prisma.$transaction(async tx => {
      const created = await tx.activity.create({ data: {
        schoolId: actor.schoolId!, teacherId: actor.id, classId: input.classId, title: input.title, description: input.description, topic: input.topic, game: input.game, opensAt: input.opensAt, closesAt: input.closesAt, status: "OPEN",
        questions: { create: input.questions.map((question, position) => ({ ...question, position })) },
      }, select: { id: true } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: created.id, action: "ACTIVITY_CREATED" } });
      return created;
    });
    return Response.json({ id: item.id }, { status: 201, headers });
  } catch (error) { return teacherError(error); }
}
