import { prisma } from "@/lib/prisma";
import { audit, body, coordinator, errorResponse, headers, mutation, parseClass, validTeachers } from "@/lib/coordination-server";

export async function POST(request: Request) {
  try {
    mutation(request);
    const actor = await coordinator();
    const input = await body(request);
    const fields = parseClass(input);
    const teacherIds = await validTeachers(actor.schoolId!, input.teacherIds);
    const created = await prisma.$transaction(async tx => {
      const item = await tx.schoolClass.create({ data: { schoolId: actor.schoolId!, ...fields, teachers: { create: teacherIds.map(teacherId => ({ teacherId })) } } });
      await audit(tx, actor.schoolId!, actor.id, item.id, "CLASS_CREATED");
      return item;
    });
    return Response.json({ id: created.id }, { status: 201, headers });
  } catch (error) { return errorResponse(error); }
}
