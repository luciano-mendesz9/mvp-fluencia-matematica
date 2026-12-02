import "server-only";

import { prisma } from "@/lib/prisma";
import { ApiError, teacher } from "@/lib/teacher-server";
import { buildDashboard, type DashboardPeriod } from "@/lib/dashboard-analytics";

export function dashboardPeriod(value: string | null): DashboardPeriod {
  if (value === null) return "90";
  if (value === "30" || value === "90" || value === "365" || value === "all") return value;
  throw new ApiError(400, "Período inválido.");
}

export async function loadDashboard(classId: string | null, period: DashboardPeriod) {
  const actor = await teacher();
  const now = new Date();
  const start = period === "all" ? null : new Date(now.getTime() - Number(period) * 86_400_000);
  const [classes, preference] = await Promise.all([
    prisma.schoolClass.findMany({
      where: { schoolId: actor.schoolId!, deletedAt: null, teachers: { some: { teacherId: actor.id } } },
      select: { id: true, name: true, gradeYear: true, academicYear: true, shift: true },
      orderBy: [{ academicYear: "desc" }, { gradeYear: "asc" }, { name: "asc" }],
    }),
    prisma.teacherDashboardPreference.findUnique({ where: { teacherId: actor.id } }),
  ]);
  const selectedId = classId ?? preference?.selectedClassId ?? classes[0]?.id;
  if (!selectedId) return { classes, report: null, selectedId: null };
  if (!classes.some(item => item.id === selectedId)) throw new ApiError(404, "Turma não encontrada ou não atribuída a você.");
  const [schoolClass, goal] = await Promise.all([
    prisma.schoolClass.findUniqueOrThrow({ where: { id: selectedId }, select: {
      id: true, name: true, gradeYear: true, academicYear: true, shift: true,
      students: { where: { role: "STUDENT", deletedAt: null }, select: { id: true, firstName: true, lastName: true, status: true, xpEvents: { where: { classId: selectedId }, select: { amount: true } } } },
      activities: { where: { status: { not: "DRAFT" }, opensAt: { lte: now, ...(start ? { gte: start } : {}) } }, select: { id: true, title: true, game: true, topic: true, opensAt: true, status: true,
        questions: { select: { id: true, position: true, topic: true, difficulty: true, type: true, correctOption: true, correctBoolean: true, expectedAnswer: true, flashData: true } },
        submissions: { select: { id: true, studentId: true, submittedAt: true, gameResult: true, answers: { select: { questionId: true, value: true, isCorrect: true, manualGrade: true, elapsedMs: true } } } },
      } },
    } }),
    prisma.teacherDashboardGoal.findUnique({ where: { teacherId_classId: { teacherId: actor.id, classId: selectedId } } }),
  ]);
  const report = buildDashboard({
    id: schoolClass.id, name: schoolClass.name, gradeYear: schoolClass.gradeYear, academicYear: schoolClass.academicYear, shift: schoolClass.shift === "MORNING" ? "Manhã" : "Tarde",
    students: schoolClass.students.map(item => ({ id: item.id, name: `${item.firstName} ${item.lastName}`, status: item.status, xp: item.xpEvents.reduce((sum, event) => sum + event.amount, 0) })),
    activities: schoolClass.activities,
  }, period, { accuracy: goal?.accuracyTarget ?? 75, participation: goal?.participationTarget ?? 80 }, now);
  return { classes, report, selectedId };
}
