import assert from "node:assert/strict";
import { test } from "node:test";
import { writeFile } from "node:fs/promises";
import { buildDashboard, type DashboardInput } from "./dashboard-analytics";
import { dashboardCsv, dashboardPdf } from "./dashboard-export";

const now = new Date("2026-12-01T12:00:00Z");
function fixture(): DashboardInput {
  const students: DashboardInput["students"] = [
    { id: "a", name: "Ana Silva", status: "ACTIVE", xp: 90 },
    { id: "b", name: "Beto Lima", status: "ACTIVE", xp: 0 },
    { id: "c", name: "Cris Melo", status: "INACTIVE", xp: 80 },
  ];
  const activities: DashboardInput["activities"] = [1, 2, 3, 4].map((number) => {
    const questions = Array.from({ length: 5 }, (_, index) => ({ id: `${number}-${index}`, position: index, topic: "Multiplicação", difficulty: "EASY", type: "OBJECTIVE" as const, correctOption: 1, correctBoolean: null, expectedAnswer: null, flashData: null }));
    const correct = number <= 2 ? 2 : 5;
    return { id: String(number), title: `Atividade ${number}`, game: "CONTRA_O_TEMPO", topic: "Multiplicação", opensAt: new Date(`2026-11-${String(number * 5).padStart(2, "0")}T12:00:00Z`), status: "OPEN",
      questions, submissions: [
        { id: `ana-${number}`, studentId: "a", submittedAt: new Date(`2026-11-${String(number * 5).padStart(2, "0")}T14:00:00Z`), gameResult: null, answers: questions.map((question, index) => ({ questionId: question.id, value: index < correct ? "1" : "0", isCorrect: null, manualGrade: null, elapsedMs: null })) },
        ...(number === 4 ? [{ id: "cris-4", studentId: "c", submittedAt: new Date("2026-11-20T15:00:00Z"), gameResult: null, answers: questions.map(question => ({ questionId: question.id, value: "1", isCorrect: null, manualGrade: null, elapsedMs: null })) }] : []),
      ] };
  });
  return { id: "class-1", name: "5º A", gradeYear: 5, academicYear: 2026, shift: "Manhã", students, activities };
}

test("agrega apenas alunos ativos e usa a mesma base para metas e distribuição", () => {
  const report = buildDashboard(fixture(), "90", { accuracy: 75, participation: 80 }, now);
  assert.equal(report.metrics.activities, 4);
  assert.equal(report.metrics.expected, 8);
  assert.equal(report.metrics.submissions, 4);
  assert.equal(report.metrics.participation, 50);
  assert.equal(report.metrics.accuracy, 70);
  assert.equal(report.metrics.correct, 14);
  assert.equal(report.metrics.evidenceStudents, 1);
  assert.equal(report.metrics.atGoal, 0);
  assert.equal(report.distribution.find(item => item.label === "Sem dados")?.count, 1);
  assert.equal(report.timeline[3].total, 5);
  assert.equal(report.students.find(item => item.id === "c")?.score.total, 5);
});

test("marca evolução só com quatro atividades do mesmo jogo e amostra suficiente", () => {
  const report = buildDashboard(fixture(), "90", undefined, now);
  const ana = report.students.find(item => item.id === "a")!;
  assert.equal(ana.trend.kind, "up");
  assert.equal(ana.trend.delta, 60);
  assert.equal(ana.trend.projection, 100);
  assert.ok(ana.badges.includes("Em evolução"));
  assert.ok(report.alerts.some(item => item.studentId === "a" && item.kind === "up"));
  assert.ok(report.alerts.some(item => item.studentId === "b" && item.kind === "pending"));
  const short = buildDashboard(fixture(), "30", undefined, new Date("2026-11-12T12:00:00Z"));
  assert.equal(short.trend.kind, "insufficient");
  assert.equal(short.trend.projection, null);
});

test("tabuada separa operação e número sem duplicar no total geral", () => {
  const data = fixture();
  data.activities = [{ id: "flash-1", title: "Flash", game: "TABUADA_FLASH", topic: "Tabuada", opensAt: new Date("2026-11-30T12:00:00Z"), status: "OPEN",
    questions: [{ id: "q1", position: 0, topic: "Tabuada", difficulty: "EASY", type: "SUBJECTIVE", correctOption: null, correctBoolean: null, expectedAnswer: "12", flashData: { tables: [3], operations: ["*"] } }],
    submissions: [{ id: "s1", studentId: "a", submittedAt: now, gameResult: null, answers: [{ questionId: "q1", value: "12", isCorrect: true, manualGrade: null, elapsedMs: 2000 }] }] }];
  const report = buildDashboard(data, "30", undefined, now);
  assert.equal(report.metrics.correct, 1);
  assert.equal(report.tables.find(item => item.name === "3")?.correct, 1);
  assert.equal(report.operations.find(item => item.name === "*")?.correct, 1);
  assert.equal(report.tables.find(item => item.name === "3")?.status, "amostra_pequena");
  assert.equal(report.metrics.averageResponseMs, 2000);
});

test("planilha e PDF usam o mesmo relatório sem falhar com acentos ou nomes longos", async () => {
  const data = fixture();
  data.students[0].name = "Áluna =Teste de Nome Muito Longo Para Conferir o Corte do Texto no Documento";
  data.students[1].name = "=SOMA(1;1)";
  const report = buildDashboard(data, "90", undefined, now);
  const csv = dashboardCsv(report, "students");
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes("Áluna =Teste"));
  assert.ok(csv.includes("'=SOMA(1;1)"));
  const bytes = await dashboardPdf(report, { title: "Diagnóstico de Multiplicação", sections: ["overview", "students", "skills", "flash"] });
  assert.equal(Buffer.from(bytes.subarray(0, 4)).toString(), "%PDF");
  assert.ok(bytes.length > 3000);
  if (process.env.DASHBOARD_TEST_PDF) await writeFile(process.env.DASHBOARD_TEST_PDF, bytes);
});
