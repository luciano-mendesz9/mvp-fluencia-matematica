import { prisma } from "@/lib/prisma";
import { body, globalStatus, headers, mutation, questionFields, teacher, teacherError } from "@/lib/teacher-server";

export async function POST(request: Request) {
  try {
    mutation(request);
    const actor = await teacher();
    const input = await body(request);
    const status = globalStatus(input.status);
    const question = questionFields(input.question);
    const item = await prisma.$transaction(async tx => {
      const created = await tx.globalQuestion.create({ data: { ...question, authorId: actor.id, schoolId: actor.schoolId!, status }, select: { id: true } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: created.id, action: status === "PUBLISHED" ? "GLOBAL_QUESTION_PUBLISHED" : "GLOBAL_QUESTION_CREATED" } });
      return created;
    });
    return Response.json({ id: item.id }, { status: 201, headers });
  } catch (error) { return teacherError(error); }
}
