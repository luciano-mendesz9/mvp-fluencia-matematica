import { prisma } from "@/lib/prisma";
import { ApiError, audit, body, coordinator, errorResponse, headers, mutation, parseClass, uuid, validTeachers } from "@/lib/coordination-server";

type Context = { params: Promise<{ id: string }> };
export async function PUT(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await coordinator();
    const { id } = await context.params;
    if (!uuid(id)) throw new ApiError(400, "Turma inválida.");
    const current = await prisma.schoolClass.findFirst({ where: { id, schoolId: actor.schoolId!, deletedAt: null }, select: { id: true } });
    if (!current) throw new ApiError(404, "Turma não encontrada.");
    const input = await body(request);
    const fields = parseClass(input);
    const teacherIds = await validTeachers(actor.schoolId!, input.teacherIds);
    await prisma.$transaction(async tx => {
      await tx.schoolClass.update({ where: { id }, data: fields });
      await tx.classTeacher.deleteMany({ where: { classId: id } });
      if (teacherIds.length) await tx.classTeacher.createMany({ data: teacherIds.map(teacherId => ({ classId: id, teacherId })) });
      await audit(tx, actor.schoolId!, actor.id, id, "CLASS_UPDATED");
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return errorResponse(error); }
}

export async function DELETE(request: Request, context: Context) {
  try {
    mutation(request);
    const actor = await coordinator();
    const { id } = await context.params;
    if (!uuid(id)) throw new ApiError(400, "Turma inválida.");
    const current = await prisma.schoolClass.findFirst({ where: { id, schoolId: actor.schoolId!, deletedAt: null }, select: { id: true } });
    if (!current) throw new ApiError(404, "Turma não encontrada.");
    await prisma.$transaction(async tx => {
      await tx.user.updateMany({ where: { classId: id, schoolId: actor.schoolId! }, data: { classId: null } });
      await tx.classTeacher.deleteMany({ where: { classId: id } });
      await tx.schoolClass.update({ where: { id }, data: { deletedAt: new Date(), status: "INACTIVE" } });
      await audit(tx, actor.schoolId!, actor.id, id, "CLASS_REMOVED");
    });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return errorResponse(error); }
}
