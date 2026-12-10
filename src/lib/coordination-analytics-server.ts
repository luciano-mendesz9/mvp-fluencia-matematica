import "server-only";

import { Prisma } from "@prisma/client";
import { ApiError, coordinator, uuid } from "@/lib/coordination-server";
import { prisma } from "@/lib/prisma";
import { evaluateAnswer } from "@/lib/teacher-grading";
import {
  coordinationDay, coordinationPeriods, coordinationTimeZone, teacherAlerts,
  type CoordinationAlert, type CoordinationAnalytics, type CoordinationPeriod,
} from "@/lib/coordination-analytics";

type ClassStats = {
  id: string; students: number; logins: number; participants: number;
  activities: number; submissions: number;
};
type SkillRow = CoordinationAnalytics["skills"][number];
type TimelineRow = { bucket: number; submissions: number };
type AnswerRow = Parameters<typeof evaluateAnswer>[0] & NonNullable<Parameters<typeof evaluateAnswer>[1]>
  & { classId: string; bucket: number; topic: string };
type ReviewRow = { id: string; latest: Date; count: number };
const emptyScore = () => ({ graded: 0, correct: 0 });

function addScore<K>(map: Map<K, ReturnType<typeof emptyScore>>, key: K, correct: boolean) {
  const score = map.get(key) ?? emptyScore();
  score.graded += 1;
  score.correct += Number(correct);
  map.set(key, score);
}

export async function loadCoordinationAnalytics(params: URLSearchParams): Promise<CoordinationAnalytics> {
  const actor = await coordinator();
  const schoolId = actor.schoolId!;
  const now = new Date();
  const currentYear = Number(new Intl.DateTimeFormat("en", { timeZone: coordinationTimeZone, year: "numeric" }).format(now));
  const period = Number(params.get("period") ?? "30") as CoordinationPeriod;
  const requestedYear = params.get("year");
  const classId = params.get("classId");
  if (!coordinationPeriods.includes(period)) throw new ApiError(400, "Período inválido.");
  if (requestedYear !== null && !/^\d{4}$/.test(requestedYear)) throw new ApiError(400, "Ano letivo inválido.");
  if (classId !== null && !uuid(classId)) throw new ApiError(400, "Turma inválida.");

  const available = await prisma.schoolClass.findMany({
    where: { schoolId, deletedAt: null, academicYear: { lte: currentYear } },
    select: {
      id: true, name: true, academicYear: true, gradeYear: true, shift: true, status: true,
      teachers: { where: { teacher: { schoolId, role: "TEACHER", status: "ACTIVE", deletedAt: null } }, select: { teacherId: true } },
    },
    orderBy: [{ academicYear: "desc" }, { gradeYear: "asc" }, { name: "asc" }, { shift: "asc" }],
  });
  const selected = classId ? available.find(item => item.id === classId) : null;
  if (classId && !selected) throw new ApiError(404, "Turma não encontrada nesta escola.");
  const years = [...new Set([currentYear, ...available.map(item => item.academicYear)])].sort((a, b) => b - a);
  const year = requestedYear !== null ? Number(requestedYear)
    : selected?.academicYear ?? available.find(item => item.status === "ACTIVE")?.academicYear ?? available[0]?.academicYear ?? currentYear;
  if (!years.includes(year)) throw new ApiError(400, "Ano letivo indisponível.");
  if (selected && selected.academicYear !== year) throw new ApiError(404, "Turma não encontrada no ano letivo informado.");

  const historical = year < currentYear;
  const end = historical ? new Date(Date.UTC(year + 1, 0, 1, 3) - 1) : now;
  const start = new Date(Math.max(Date.UTC(year, 0, 1, 3), end.getTime() - period * coordinationDay));
  const week = coordinationDay * 7;
  const bucketCount = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / week));
  const bucketIndex = Prisma.sql`LEAST(${bucketCount - 1}::integer, FLOOR(EXTRACT(EPOCH FROM (s."submittedAt" - ${start}::timestamp)) / 604800)::integer)`;
  const inYear = available.filter(item => item.academicYear === year);
  const scope = selected ? [selected] : inYear;
  const teacherIds = scope.flatMap(item => item.teachers.map(link => link.teacherId));
  const latestActivityFilter = {
    schoolId, class: { schoolId, deletedAt: null, academicYear: year },
    status: { not: "DRAFT" as const }, opensAt: { lte: end }, ...(classId ? { classId } : {}),
  };
  const teacherWhere = { schoolId, status: "ACTIVE" as const, role: "TEACHER" as const, deletedAt: null,
    ...(classId || historical ? { id: { in: [...new Set(teacherIds)] } } : {}) };

  const scopeIds = scope.map(item => item.id);
  const scopes = scopeIds.length ? Prisma.sql`IN (${Prisma.join(scopeIds.map(id => Prisma.sql`${id}::uuid`))})` : Prisma.sql`IN (NULL::uuid)`;
  const eligibleActivities = Prisma.sql`
    SELECT a.id, a."classId", a."opensAt", a."teacherId"
    FROM "Activity" a
    WHERE a."schoolId" = ${schoolId}::uuid AND a."classId" ${scopes}
      AND a.status <> 'DRAFT' AND a."opensAt" <= ${end}
  `;
  const reportSubmissions = Prisma.sql`
    SELECT s.id, s."studentId", s."submittedAt", a."classId"
    FROM activity_scope a
    JOIN "ActivitySubmission" s ON s."activityId" = a.id
    JOIN "User" u ON u.id = s."studentId" AND u."schoolId" = ${schoolId}::uuid AND u.role = 'STUDENT'
    WHERE s."submittedAt" >= ${start} AND s."submittedAt" <= ${end}
  `;
  const [classStats, answers, byWeek, teachers, reviews, unassigned] = await Promise.all([
    prisma.$queryRaw<ClassStats[]>`
      WITH activity_scope AS (${eligibleActivities}), submissions AS (${reportSubmissions}),
      roster AS (
        SELECT u."classId" AS id, COUNT(*)::integer AS students,
          COUNT(*) FILTER (WHERE EXISTS (
            SELECT 1 FROM "AuthSession" l WHERE l."userId" = u.id AND l."createdAt" BETWEEN ${start} AND ${end}
          ))::integer AS logins
        FROM "User" u WHERE u."schoolId" = ${schoolId}::uuid AND u."classId" ${scopes}
          AND u.role = 'STUDENT' AND u.status = 'ACTIVE' AND u."deletedAt" IS NULL GROUP BY u."classId"
      ), participation AS (
        SELECT s."classId" AS id, COUNT(*)::integer AS submissions,
          COUNT(DISTINCT u.id) FILTER (WHERE u."classId" = s."classId" AND u.status = 'ACTIVE' AND u."deletedAt" IS NULL)::integer AS participants
        FROM submissions s JOIN "User" u ON u.id = s."studentId"
        GROUP BY s."classId"
      ), offered AS (
        SELECT "classId" AS id, COUNT(*)::integer AS activities FROM activity_scope WHERE "opensAt" >= ${start} GROUP BY "classId"
      )
      SELECT c.id, COALESCE(roster.students, 0) AS students, COALESCE(roster.logins, 0) AS logins,
        COALESCE(p.participants, 0) AS participants, COALESCE(p.submissions, 0) AS submissions,
        COALESCE(o.activities, 0) AS activities
      FROM "SchoolClass" c LEFT JOIN roster ON roster.id = c.id LEFT JOIN participation p ON p.id = c.id
      LEFT JOIN offered o ON o.id = c.id WHERE c."schoolId" = ${schoolId}::uuid AND c.id ${scopes}
    `,
    prisma.$queryRaw<AnswerRow[]>`
      WITH activity_scope AS (${eligibleActivities}), submissions AS (${reportSubmissions})
      SELECT s."classId", ${bucketIndex} AS bucket,
        q.topic, q.type::text AS type, q."correctOption", q."correctBoolean", q."expectedAnswer",
        r.value, r."manualGrade", r."isCorrect"
      FROM submissions s JOIN "ActivityAnswer" r ON r."submissionId" = s.id
      JOIN "ActivityQuestion" q ON q.id = r."questionId"
    `,
    prisma.$queryRaw<TimelineRow[]>`
      WITH activity_scope AS (${eligibleActivities}), submissions AS (${reportSubmissions})
      SELECT ${bucketIndex} AS bucket,
        COUNT(*)::integer AS submissions FROM submissions s GROUP BY 1
    `,
    prisma.user.findMany({
      where: teacherWhere, orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
      select: {
        id: true, firstName: true, lastName: true, createdAt: true,
        sessions: { where: { createdAt: { lte: end } }, orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
        createdActivities: { where: latestActivityFilter, orderBy: { opensAt: "desc" }, take: 1, select: { opensAt: true } },
        _count: { select: {
          sessions: { where: { createdAt: { gte: start, lte: end } } },
          createdActivities: { where: { ...latestActivityFilter, opensAt: { gte: start, lte: end } } },
        } },
      },
    }),
    prisma.$queryRaw<ReviewRow[]>`
      WITH activity_scope AS (${eligibleActivities})
      SELECT r."reviewedById" AS id, MAX(r."reviewedAt") AS latest,
        COUNT(*) FILTER (WHERE r."reviewedAt" >= ${start})::integer AS count
      FROM activity_scope a JOIN "ActivitySubmission" s ON s."activityId" = a.id
      JOIN "ActivityAnswer" r ON r."submissionId" = s.id JOIN "User" u ON u.id = r."reviewedById"
      WHERE r."reviewedAt" <= ${end} AND u."schoolId" = ${schoolId}::uuid AND u.role = 'TEACHER'
      GROUP BY 1
    `,
    !classId && !historical ? prisma.user.count({
      where: { schoolId, role: "STUDENT", status: "ACTIVE", deletedAt: null, OR: [
        { classId: null }, { class: { is: { OR: [{ status: "INACTIVE" }, { deletedAt: { not: null } }, { academicYear: { not: year } }] } } },
      ] },
    }) : Promise.resolve(null),
  ]);

  const stats = new Map(classStats.map(row => [row.id, row]));
  const classScores = new Map<string, ReturnType<typeof emptyScore>>();
  const weeklyScores = new Map<number, ReturnType<typeof emptyScore>>();
  const skillScores = new Map<string, ReturnType<typeof emptyScore>>();
  for (const answer of answers) {
    const grade = evaluateAnswer(answer, answer);
    if (grade !== "correct" && grade !== "incorrect") continue;
    addScore(classScores, answer.classId, grade === "correct");
    addScore(weeklyScores, answer.bucket, grade === "correct");
    addScore(skillScores, answer.topic.trim() || "Sem assunto", grade === "correct");
  }
  const skills: SkillRow[] = [...skillScores].map(([topic, score]) => ({ topic, ...score }))
    .sort((a, b) => b.graded - a.graded || a.topic.localeCompare(b.topic, "pt-BR"));
  const rows = scope.flatMap(item => {
    const metrics = stats.get(item.id);
    return metrics ? [{
      ...metrics, ...classScores.get(item.id) ?? emptyScore(), name: item.name, gradeYear: item.gradeYear, academicYear: item.academicYear,
      shift: item.shift === "MORNING" ? "Manhã" as const : "Tarde" as const,
      active: item.status === "ACTIVE", teachers: item.teachers.length,
    }] : [];
  });
  const teacherClasses = new Map<string, string[]>();
  for (const item of scope) for (const link of item.teachers) {
    const names = teacherClasses.get(link.teacherId) ?? [];
    names.push(`${item.name} · ${item.shift === "MORNING" ? "Manhã" : "Tarde"}`);
    teacherClasses.set(link.teacherId, names);
  }
  const reviewMap = new Map(reviews.map(row => [row.id, row]));
  const staff = teachers.map(teacher => {
    const review = reviewMap.get(teacher.id);
    const activity = teacher.createdActivities[0]?.opensAt;
    const lastAction = Math.max(activity?.getTime() ?? 0, review?.latest?.getTime() ?? 0);
    return {
      id: teacher.id, name: `${teacher.firstName} ${teacher.lastName}`, createdAt: teacher.createdAt,
      classes: teacherClasses.get(teacher.id) ?? [], lastLogin: teacher.sessions[0]?.createdAt.toISOString() ?? null,
      lastTeachingAction: lastAction ? new Date(lastAction).toISOString() : null,
      logins: teacher._count.sessions, activities: teacher._count.createdActivities, reviews: review?.count ?? 0,
    };
  });
  const alerts: CoordinationAlert[] = historical ? [] : [
    ...staff.flatMap(teacher => teacherAlerts(teacher, now)),
    ...rows.filter(row => row.active && row.teachers === 0).map(row => ({
      id: `coverage:${row.id}`, severity: "Alta" as const, kind: "Turmas" as const,
      title: "Turma sem docente ativo", subject: `${row.name} · ${row.shift}`,
      detail: `${row.students} alunos ativos e nenhum vínculo com docente ativo.`,
      action: "Revise a atribuição de professores da turma.", href: `/coordenacao/turmas/${row.id}`,
    })),
  ];
  alerts.sort((a, b) => Number(b.severity === "Alta") - Number(a.severity === "Alta") || a.subject.localeCompare(b.subject, "pt-BR"));
  const buckets = new Map(byWeek.map(row => [row.bucket, row]));
  const timeline = Array.from({ length: bucketCount }, (_, bucket) => ({
    submissions: buckets.get(bucket)?.submissions ?? 0, ...weeklyScores.get(bucket) ?? emptyScore(),
    start: new Date(start.getTime() + bucket * week).toISOString(),
    end: new Date(Math.min(end.getTime(), start.getTime() + (bucket + 1) * week - 1)).toISOString(),
  }));
  return {
    school: actor.school!.name, filters: { year, period, classId }, years, rows, alerts, skills, timeline, historical, unassigned,
    teachers: staff.map(({ createdAt, ...teacher }) => { void createdAt; return teacher; }),
    classes: inYear.map(item => ({ id: item.id, name: item.name, shift: item.shift === "MORNING" ? "Manhã" : "Tarde" })),
    start: start.toISOString(), end: end.toISOString(), generatedAt: now.toISOString(),
  };
}
