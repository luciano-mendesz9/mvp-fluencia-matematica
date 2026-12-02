import { evaluateAnswer } from "@/lib/teacher-grading";
import { gameTitle } from "@/lib/game-catalog";
import type { FlashQuestion } from "@/lib/tabuada-flash";

export type DashboardPeriod = "30" | "90" | "365" | "all";
export type DashboardStatus = "consolidado" | "em_desenv" | "atencao" | "amostra_pequena" | "sem_dados";
export type DashboardInput = {
  id: string; name: string; gradeYear: number; academicYear: number; shift: string;
  students: { id: string; name: string; status: "ACTIVE" | "INACTIVE"; xp: number }[];
  activities: {
    id: string; title: string; game: string; topic: string | null; opensAt: Date; status: string;
    questions: { id: string; position: number; topic: string; difficulty: string; type: "OBJECTIVE" | "SUBJECTIVE" | "TRUE_FALSE"; correctOption: number | null; correctBoolean: boolean | null; expectedAnswer: string | null; flashData: unknown }[];
    submissions: { id: string; studentId: string; submittedAt: Date; gameResult: unknown; answers: { questionId: string; value: string; isCorrect: boolean | null; manualGrade: boolean | null; elapsedMs: number | null }[] }[];
  }[];
};

export type Score = { correct: number; incorrect: number; pending: number; total: number; accuracy: number | null; elapsedAverageMs: number | null; activities: number };
export type SkillScore = Score & { name: string; status: DashboardStatus };
export type Trend = { kind: "up" | "down" | "stable" | "insufficient"; delta: number | null; game: string | null; projection: number | null; samples: number };
export type StudentInsight = {
  id: string; name: string; active: boolean; xp: number; score: Score; participation: number | null; submitted: number;
  status: DashboardStatus | "inactive"; badges: string[]; trend: Trend; alerts: string[]; topics: SkillScore[];
  games: (SkillScore & { id: string })[]; tables: SkillScore[]; operations: SkillScore[];
  difficulty: SkillScore[]; levels: SkillScore[];
  history: { id: string; title: string; game: string; date: string; accuracy: number | null; correct: number; total: number; elapsedAverageMs: number | null }[];
};
export type DashboardReport = {
  class: { id: string; name: string; gradeYear: number; academicYear: number; shift: string };
  period: DashboardPeriod; generatedAt: string; goals: { accuracy: number; participation: number };
  metrics: { students: number; activeStudents: number; activities: number; submissions: number; expected: number; participation: number | null; accuracy: number | null; correct: number; incorrect: number; pending: number; averageStudentAccuracy: number | null; medianStudentAccuracy: number | null; standardDeviation: number | null; averageResponseMs: number | null; atGoal: number; evidenceStudents: number };
  trend: Trend;
  distribution: { label: string; count: number }[];
  timeline: { id: string; title: string; game: string; date: string; accuracy: number | null; participation: number | null; correct: number; total: number; submissions: number }[];
  topics: SkillScore[]; games: (SkillScore & { id: string })[]; tables: SkillScore[]; operations: SkillScore[]; difficulty: SkillScore[]; levels: SkillScore[];
  students: StudentInsight[];
  alerts: { kind: "down" | "up" | "attention" | "pending"; studentId?: string; title: string; detail: string }[];
};

type RecordItem = { studentId: string; activityId: string; game: string; topic: string; difficulty: string; tableNumbers: number[]; operations: string[]; correct: boolean | null; elapsedMs: number | null };
type ActivityPoint = { id: string; title: string; game: string; date: string; correct: number; total: number; submissions: number; participation: number | null; accuracy: number | null };
const round = (value: number) => Math.round(value * 10) / 10;
const percent = (part: number, whole: number) => whole > 0 ? round(100 * part / whole) : null;
const mean = (values: number[]) => values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
const median = (values: number[]) => { if (!values.length) return null; const sorted = [...values].sort((a, b) => a - b); const middle = Math.floor(sorted.length / 2); return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2; };
const dateString = (date: Date) => date.toISOString().slice(0, 10);

function score(records: RecordItem[]): Score {
  const correct = records.filter(item => item.correct === true).length;
  const incorrect = records.filter(item => item.correct === false).length;
  const pending = records.filter(item => item.correct === null).length;
  const times = records.flatMap(item => item.elapsedMs === null ? [] : [item.elapsedMs]);
  return { correct, incorrect, pending, total: correct + incorrect, accuracy: percent(correct, correct + incorrect), elapsedAverageMs: times.length ? Math.round(mean(times)!) : null, activities: new Set(records.map(item => item.activityId)).size };
}

export function evidenceStatus(value: Score): DashboardStatus {
  if (!value.total) return "sem_dados";
  if (value.total < 5 || value.activities < 2) return "amostra_pequena";
  if ((value.accuracy ?? 0) >= 80) return "consolidado";
  if ((value.accuracy ?? 0) >= 60) return "em_desenv";
  return "atencao";
}

function skills(records: RecordItem[], key: "topic" | "tableNumbers" | "operations" | "difficulty", names?: string[]): SkillScore[] {
  const found = names ?? [...new Set(records.flatMap(item => key === "topic" ? [item.topic] : key === "tableNumbers" ? item.tableNumbers.map(String) : key === "difficulty" ? [item.difficulty] : item.operations))];
  return found.map(name => {
    const selected = records.filter(item => key === "topic" ? item.topic === name : key === "tableNumbers" ? item.tableNumbers.includes(Number(name)) : key === "difficulty" ? item.difficulty === name : item.operations.includes(name));
    const value = score(selected);
    return { name, ...value, status: evidenceStatus(value) };
  }).sort((a, b) => key === "tableNumbers" ? Number(a.name) - Number(b.name) : key === "operations" || key === "difficulty" ? found.indexOf(a.name) - found.indexOf(b.name) : (a.accuracy ?? -1) - (b.accuracy ?? -1) || a.name.localeCompare(b.name, "pt-BR"));
}

function gameSkills(records: RecordItem[]) {
  return [...new Set(records.map(item => item.game))].map(id => {
    const value = score(records.filter(item => item.game === id));
    return { id, name: gameTitle(id), ...value, status: evidenceStatus(value) };
  }).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

function trend(points: { game: string; accuracy: number | null; total: number }[]): Trend {
  const valid = points.filter(item => item.accuracy !== null && item.total >= 5);
  const games = [...new Set(valid.map(item => item.game).reverse())];
  const recentGame = games.find(game => valid.filter(item => item.game === game).length >= 4);
  if (!recentGame) return { kind: "insufficient", delta: null, game: games[0] ?? null, projection: null, samples: games[0] ? valid.filter(item => item.game === games[0]).length : 0 };
  const comparable = valid.filter(item => item.game === recentGame).slice(-4);
  const first = mean(comparable.slice(0, 2).map(item => item.accuracy!))!;
  const last = mean(comparable.slice(2).map(item => item.accuracy!))!;
  const delta = round(last - first);
  return { kind: delta >= 10 ? "up" : delta <= -10 ? "down" : "stable", delta, game: recentGame, projection: round(Math.max(0, Math.min(100, last + delta / 2))), samples: 4 };
}

export function buildDashboard(input: DashboardInput, period: DashboardPeriod, goals = { accuracy: 75, participation: 80 }, now = new Date()): DashboardReport {
  const days = period === "all" ? null : Number(period);
  const start = days === null ? null : new Date(now.getTime() - days * 86_400_000);
  const activities = input.activities.filter(item => item.status !== "DRAFT" && item.opensAt <= now && (!start || item.opensAt >= start)).sort((a, b) => a.opensAt.getTime() - b.opensAt.getTime());
  const activeIds = new Set(input.students.filter(item => item.status === "ACTIVE").map(item => item.id));
  const records: RecordItem[] = [];
  const points: ActivityPoint[] = [];
  const history = new Map<string, StudentInsight["history"]>();
  for (const activity of activities) {
    const questions = new Map(activity.questions.map(question => [question.id, question]));
    const activityRecords: RecordItem[] = [];
    const validSubmissions = activity.submissions.filter(submission => activeIds.has(submission.studentId) || input.students.some(item => item.id === submission.studentId));
    for (const submission of validSubmissions) {
      const submissionRecords: RecordItem[] = [];
      for (const answer of submission.answers) {
        const question = questions.get(answer.questionId);
        if (!question || !answer.value.trim()) continue;
        const result = evaluateAnswer(question, answer);
        const flash = question.flashData && typeof question.flashData === "object" && !Array.isArray(question.flashData) ? question.flashData as Partial<FlashQuestion> : null;
        const item: RecordItem = {
          studentId: submission.studentId, activityId: activity.id, game: activity.game, topic: question.topic || activity.topic || "Sem assunto", difficulty: question.difficulty,
          tableNumbers: Array.isArray(flash?.tables) ? flash.tables.filter((value): value is number => typeof value === "number") : [],
          operations: Array.isArray(flash?.operations) ? flash.operations.filter(value => typeof value === "string") : [],
          correct: result === "correct" ? true : result === "incorrect" ? false : null,
          elapsedMs: answer.elapsedMs !== null && answer.elapsedMs >= 0 ? answer.elapsedMs : null,
        };
        records.push(item); if (activeIds.has(submission.studentId)) activityRecords.push(item); submissionRecords.push(item);
      }
      const value = score(submissionRecords);
      history.set(submission.studentId, [...(history.get(submission.studentId) ?? []), { id: activity.id, title: activity.title, game: activity.game, date: dateString(submission.submittedAt), accuracy: value.accuracy, correct: value.correct, total: value.total, elapsedAverageMs: value.elapsedAverageMs }]);
    }
    const value = score(activityRecords);
    const activeSubmissions = validSubmissions.filter(item => activeIds.has(item.studentId)).length;
    points.push({ id: activity.id, title: activity.title, game: activity.game, date: dateString(activity.opensAt), correct: value.correct, total: value.total, submissions: activeSubmissions, participation: percent(activeSubmissions, activeIds.size), accuracy: value.accuracy });
  }
  const students: StudentInsight[] = input.students.map(student => {
    const own = records.filter(item => item.studentId === student.id);
    const value = score(own);
    const entries = (history.get(student.id) ?? []).sort((a, b) => a.date.localeCompare(b.date));
    const studentTrend = trend(entries.map(item => ({ game: item.game, accuracy: item.accuracy, total: item.total })));
    const ownTopics = skills(own, "topic");
    const ownTables = skills(own, "tableNumbers", Array.from({ length: 11 }, (_, i) => String(i + 2)));
    const ownOperations = skills(own, "operations", ["+", "-", "*", "/"]);
    const submitted = entries.length;
    const participation = percent(submitted, activities.length);
    const badges = [
      ...(value.total >= 20 && (value.accuracy ?? 0) >= 80 ? ["Consistência"] : []),
      ...(studentTrend.kind === "up" ? ["Em evolução"] : []),
      ...(submitted >= 3 && (participation ?? 0) >= 80 ? ["Participação"] : []),
      ...(score(own.filter(item => item.game === "TABUADA_FLASH")).total >= 10 && (score(own.filter(item => item.game === "TABUADA_FLASH")).accuracy ?? 0) >= 80 ? ["Tabuada"] : []),
    ];
    const alerts = [
      ...(studentTrend.kind === "down" ? [`Queda de ${Math.abs(studentTrend.delta!)} p.p. nas últimas 4 atividades de ${gameTitle(studentTrend.game!)}`] : []),
      ...ownTopics.filter(item => item.status === "atencao").slice(0, 2).map(item => `${item.name}: ${item.accuracy}% de acertos em ${item.total} respostas`),
      ...(activities.length >= 2 && submitted === 0 ? ["Nenhum envio nas atividades do período"] : []),
    ];
    const status: DashboardStatus | "inactive" = student.status === "INACTIVE" ? "inactive" : evidenceStatus(value);
    return { id: student.id, name: student.name, active: student.status === "ACTIVE", xp: student.xp, score: value, participation, submitted, status, badges, trend: studentTrend, alerts, topics: ownTopics, games: gameSkills(own), tables: ownTables, operations: ownOperations,
      difficulty: skills(own, "difficulty", ["EASY", "MEDIUM", "HARD"]), levels: skills(own.filter(item => item.game === "TABUADA_FLASH"), "difficulty", ["EASY", "MEDIUM", "HARD"]), history: entries.reverse() };
  }).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const activeStudents = students.filter(item => item.active);
  const activeRecords = records.filter(item => activeIds.has(item.studentId));
  const aggregate = score(activeRecords);
  const scores = activeStudents.flatMap(item => item.score.accuracy === null ? [] : [item.score.accuracy]);
  const average = mean(scores);
  const deviation = average === null ? null : Math.sqrt(mean(scores.map(value => (value - average) ** 2))!);
  const distribution = [
    { label: "0–49%", count: scores.filter(value => value < 50).length },
    { label: "50–69%", count: scores.filter(value => value >= 50 && value < 70).length },
    { label: "70–84%", count: scores.filter(value => value >= 70 && value < 85).length },
    { label: "85–100%", count: scores.filter(value => value >= 85).length },
    { label: "Sem dados", count: activeStudents.length - scores.length },
  ];
  const alerts: DashboardReport["alerts"] = [];
  for (const student of activeStudents) {
    if (student.trend.kind === "down") alerts.push({ kind: "down", studentId: student.id, title: `${student.name} em queda`, detail: student.alerts[0] });
    else if (student.trend.kind === "up") alerts.push({ kind: "up", studentId: student.id, title: `${student.name} em evolução`, detail: `+${student.trend.delta} p.p. nas últimas 4 atividades de ${gameTitle(student.trend.game!)}` });
    if (student.status === "atencao") alerts.push({ kind: "attention", studentId: student.id, title: `${student.name} precisa de atenção`, detail: student.alerts.find(item => item.includes("respostas")) ?? `${student.score.accuracy}% de acertos em ${student.score.total} respostas` });
    if (activities.length >= 2 && student.submitted === 0) alerts.push({ kind: "pending", studentId: student.id, title: `${student.name} sem envios`, detail: `${activities.length} atividades abertas no período` });
  }
  return {
    class: { id: input.id, name: input.name, gradeYear: input.gradeYear, academicYear: input.academicYear, shift: input.shift }, period, generatedAt: now.toISOString(), goals,
    metrics: { students: students.length, activeStudents: activeStudents.length, activities: activities.length, submissions: points.reduce((sum, item) => sum + item.submissions, 0), expected: activities.length * activeStudents.length,
      participation: percent(points.reduce((sum, item) => sum + item.submissions, 0), activities.length * activeStudents.length), accuracy: aggregate.accuracy, correct: aggregate.correct, incorrect: aggregate.incorrect, pending: aggregate.pending,
      averageStudentAccuracy: average === null ? null : round(average), medianStudentAccuracy: median(scores) === null ? null : round(median(scores)!), standardDeviation: deviation === null ? null : round(deviation), averageResponseMs: aggregate.elapsedAverageMs,
      atGoal: activeStudents.filter(item => item.score.total >= 5 && item.score.activities >= 2 && (item.score.accuracy ?? 0) >= goals.accuracy).length,
      evidenceStudents: activeStudents.filter(item => item.score.total >= 5 && item.score.activities >= 2).length },
    trend: trend(points.map(item => ({ game: item.game, accuracy: item.accuracy, total: item.total }))), distribution,
    timeline: points.map(item => ({ id: item.id, title: item.title, game: item.game, date: item.date, accuracy: item.accuracy, participation: item.participation, correct: item.correct, total: item.total, submissions: item.submissions })),
    topics: skills(activeRecords, "topic"), games: gameSkills(activeRecords), tables: skills(activeRecords.filter(item => item.game === "TABUADA_FLASH"), "tableNumbers", Array.from({ length: 11 }, (_, i) => String(i + 2))), operations: skills(activeRecords.filter(item => item.game === "TABUADA_FLASH"), "operations", ["+", "-", "*", "/"]),
    difficulty: skills(activeRecords, "difficulty", ["EASY", "MEDIUM", "HARD"]), levels: skills(activeRecords.filter(item => item.game === "TABUADA_FLASH"), "difficulty", ["EASY", "MEDIUM", "HARD"]), students, alerts: alerts.slice(0, 12),
  };
}
