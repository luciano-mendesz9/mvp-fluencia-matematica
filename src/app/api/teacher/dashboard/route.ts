import { prisma } from "@/lib/prisma";
import { ApiError, body, headers, mutation, teacher, teacherError, uuid } from "@/lib/teacher-server";
import { dashboardPeriod, loadDashboard } from "@/lib/dashboard-server";

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const result = await loadDashboard(params.get("classId"), dashboardPeriod(params.get("period")));
    return Response.json(result, { headers });
  } catch (error) { return teacherError(error); }
}

export async function PATCH(request: Request) {
  try {
    mutation(request);
    const actor = await teacher();
    const input = await body(request);
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new ApiError(400, "Dados inválidos.");
    if (!uuid(input.classId)) throw new ApiError(400, "Turma inválida.");
    const schoolClass = await prisma.schoolClass.findFirst({ where: { id: input.classId, schoolId: actor.schoolId!, deletedAt: null, teachers: { some: { teacherId: actor.id } } }, select: { id: true } });
    if (!schoolClass) throw new ApiError(404, "Turma não encontrada ou não atribuída a você.");
    if (input.accuracyTarget !== undefined || input.participationTarget !== undefined) {
      if (!Number.isInteger(input.accuracyTarget) || (input.accuracyTarget as number) < 0 || (input.accuracyTarget as number) > 100 ||
        !Number.isInteger(input.participationTarget) || (input.participationTarget as number) < 0 || (input.participationTarget as number) > 100) throw new ApiError(400, "Metas devem estar entre 0 e 100%.");
      await prisma.teacherDashboardGoal.upsert({ where: { teacherId_classId: { teacherId: actor.id, classId: schoolClass.id } },
        create: { teacherId: actor.id, classId: schoolClass.id, accuracyTarget: input.accuracyTarget as number, participationTarget: input.participationTarget as number },
        update: { accuracyTarget: input.accuracyTarget as number, participationTarget: input.participationTarget as number } });
    } else if (Object.keys(input).some(key => key !== "classId")) throw new ApiError(400, "Dados inválidos.");
    await prisma.teacherDashboardPreference.upsert({ where: { teacherId: actor.id }, create: { teacherId: actor.id, selectedClassId: schoolClass.id }, update: { selectedClassId: schoolClass.id } });
    return Response.json({ ok: true }, { headers });
  } catch (error) { return teacherError(error); }
}
