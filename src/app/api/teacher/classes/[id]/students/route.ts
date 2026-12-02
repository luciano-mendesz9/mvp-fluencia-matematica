import { prisma } from "@/lib/prisma";
import { initialHash, studentCode } from "@/lib/coordination-server";
import { assignedClass, body, headers, mutation, studentFields, teacher, teacherError } from "@/lib/teacher-server";

type Context = { params: Promise<{ id: string }> };
export async function POST(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await teacher();
    const { id } = await context.params;
    await assignedClass(actor, id, true);
    const input = studentFields(await body(request));
    const accessCode = await studentCode();
    const passwordHash = await initialHash();
    const user = await prisma.$transaction(async tx => {
      const created = await tx.user.create({ data: { ...input, role: "STUDENT", schoolId: actor.schoolId!, classId: id, accessCode, passwordHash, mustChangePassword: true } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: created.id, action: "TEACHER_STUDENT_CREATED" } });
      return created;
    });
    return Response.json({ id: user.id, accessCode }, { status: 201, headers });
  } catch (error) { return teacherError(error); }
}
