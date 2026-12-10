import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError, headers, teacher, teacherError, uuid } from "@/lib/teacher-server";
import { operations } from "@/lib/math-roulette";
import { accuracy, aggregateRoulette, averageTime, reportPeriods, type GroupedRounds, type ReportPeriod, type RouletteReport } from "@/lib/math-roulette-report";
import { csvCell } from "@/lib/dashboard-export";

export async function GET(request: Request) {
  try {
    const actor = await teacher();
    const query = new URL(request.url).searchParams;
    const requested = query.get("classId");
    const studentId = query.get("studentId");
    const period = Number(query.get("period") ?? "30") as ReportPeriod;
    if (!reportPeriods.includes(period)) throw new ApiError(400, "Período inválido.");
    if ((requested && !uuid(requested)) || (studentId && !uuid(studentId))) throw new ApiError(400, "Recorte inválido.");

    const classes = await prisma.schoolClass.findMany({
      where: { schoolId: actor.schoolId!, deletedAt: null, teachers: { some: { teacherId: actor.id } } },
      select: { id: true, name: true, academicYear: true, shift: true },
      orderBy: [{ academicYear: "desc" }, { gradeYear: "asc" }, { name: "asc" }],
    });
    const classId = requested ?? classes[0]?.id ?? null;
    if (classId !== null && !classes.some(item => item.id === classId)) throw new ApiError(404, "Turma não encontrada ou não atribuída a você.");
    const students = classId ? await prisma.user.findMany({
      where: { schoolId: actor.schoolId!, classId, role: "STUDENT", deletedAt: null },
      select: { id: true, firstName: true, lastName: true },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    }) : [];
    if (studentId && !students.some(item => item.id === studentId)) throw new ApiError(404, "Aluno não encontrado na turma.");
    const since = new Date(Date.now() - period * 86_400_000);
    const rows = classId ? await prisma.$queryRaw<GroupedRounds[]>`
      SELECT r.operation::text AS operation, r."leftOperand", r."rightOperand",
        COUNT(*) FILTER (WHERE r.outcome = 'CORRECT')::integer AS correct,
        COUNT(*) FILTER (WHERE r.outcome = 'INCORRECT')::integer AS incorrect,
        COUNT(*) FILTER (WHERE r.outcome = 'TIMEOUT')::integer AS timeout,
        COALESCE(SUM(r."elapsedMs") FILTER (WHERE r.outcome IN ('CORRECT', 'INCORRECT')), 0)::double precision AS "totalMs"
      FROM "RouletteMatch" m JOIN "RouletteRound" r ON r."matchId" = m.id
      JOIN "User" u ON u.id = m."studentId"
      WHERE m."classId" = ${classId}::uuid AND m."completedAt" >= ${since}
        AND u."classId" = ${classId}::uuid AND u."schoolId" = ${actor.schoolId!}::uuid
        AND u.role = 'STUDENT' AND u."deletedAt" IS NULL
        ${studentId ? Prisma.sql`AND u.id = ${studentId}::uuid` : Prisma.sql`AND u.status = 'ACTIVE'`}
      GROUP BY r.operation, r."leftOperand", r."rightOperand"
    ` : [];
    const report: RouletteReport = { ...aggregateRoulette(rows), classes,
      students: students.map(item => ({ id: item.id, name: `${item.firstName} ${item.lastName}` })), classId, studentId, period,
    };
    if (query.get("format") === "csv") {
      const counts = (item: typeof report.totals) => [item.correct, item.incorrect, item.timeout,
        accuracy(item) === null ? "" : (accuracy(item)! * 100).toFixed(1).replace(".", ","),
        averageTime(item) === null ? "" : (averageTime(item)! / 1000).toFixed(2).replace(".", ",")];
      const lines = [
        ["Roleta Matemática"], ["Turma", classes.find(item => item.id === classId)?.name ?? ""],
        ["Aluno", report.students.find(item => item.id === studentId)?.name ?? "Turma"], ["Período em dias", period],
        ["Dimensão", "Grupo", "Acertos", "Erros", "Sem resposta", "Acertos (%)", "Tempo médio (s)"],
        ...report.operations.map(item => ["Operação", operations[item.operation].name, ...counts(item)]),
        ...report.tables.flatMap(item => [
          ["Multiplicação", item.number, ...counts(item.multiplication)],
          ["Divisão", item.number, ...counts(item.division)],
        ]),
      ];
      return new Response(`\uFEFF${lines.map(line => line.map(csvCell).join(";")).join("\r\n")}\r\n`, { headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="diagnostico-roleta-matematica.csv"',
        "Cache-Control": "private, no-store",
      } });
    }
    return Response.json(report, { headers });
  } catch (error) { return teacherError(error); }
}
