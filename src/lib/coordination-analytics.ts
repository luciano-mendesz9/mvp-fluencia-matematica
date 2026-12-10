export const coordinationPeriods = [14, 30, 60, 90] as const;
export type CoordinationPeriod = (typeof coordinationPeriods)[number];
export type CoordinationReportKind = "turmas" | "aprendizagem" | "docentes" | "alertas";
export type CoordinationClass = {
  id: string; name: string; gradeYear: number; academicYear: number; shift: "Manhã" | "Tarde";
  active: boolean; teachers: number; students: number; logins: number; participants: number;
  activities: number; submissions: number; graded: number; correct: number;
};
export type CoordinationTeacher = {
  id: string; name: string; classes: string[]; lastLogin: string | null; lastTeachingAction: string | null;
  logins: number; activities: number; reviews: number;
};
export type CoordinationAlert = {
  id: string; severity: "Alta" | "Atenção"; kind: "Docentes" | "Turmas"; title: string;
  subject: string; detail: string; action: string; href: string;
};
export type CoordinationAnalytics = {
  school: string; filters: { year: number; period: CoordinationPeriod; classId: string | null };
  years: number[]; classes: { id: string; name: string; shift: string }[];
  rows: CoordinationClass[]; teachers: CoordinationTeacher[]; alerts: CoordinationAlert[];
  skills: { topic: string; graded: number; correct: number }[];
  timeline: { start: string; end: string; submissions: number; graded: number; correct: number }[];
  start: string; end: string; generatedAt: string; historical: boolean; unassigned: number | null;
};

export const coordinationDay = 86_400_000;
export const coordinationTimeZone = "America/Fortaleza";
export const reportLabels: Record<CoordinationReportKind, string> = {
  turmas: "Participação por turma", aprendizagem: "Aprendizagem", docentes: "Uso docente", alertas: "Alertas da escola",
};
export const numeric = new Intl.NumberFormat("pt-BR");
const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat("pt-BR", { timeZone: coordinationTimeZone, day: "2-digit", month: "2-digit", year: "numeric" });
const short = new Intl.DateTimeFormat("pt-BR", { timeZone: coordinationTimeZone, day: "2-digit", month: "2-digit" });
export const reportDate = (value: string, compact = false) => (compact ? short : date).format(new Date(value));
export const percentage = (numerator: number, denominator: number) => denominator ? `${decimal.format(numerator / denominator * 100)}%` : "—";

export function teacherAlerts(teacher: CoordinationTeacher & { createdAt: Date }, now: Date): CoordinationAlert[] {
  const passedDays = (value: string | null) => Math.floor((now.getTime() - (value ? new Date(value).getTime() : teacher.createdAt.getTime())) / coordinationDay);
  const loginGap = passedDays(teacher.lastLogin);
  const teachingGap = passedDays(teacher.lastTeachingAction);
  const alerts: CoordinationAlert[] = [];
  const common = { kind: "Docentes" as const, subject: teacher.name, href: "/coordenacao/usuarios" };
  if (loginGap >= 14) alerts.push({
    ...common, id: `login:${teacher.id}`, severity: loginGap >= 30 ? "Alta" : "Atenção",
    title: teacher.lastLogin ? "Sem login recente" : "Sem login registrado",
    detail: teacher.lastLogin ? `${loginGap} dias desde o último login.` : `Conta cadastrada há ${loginGap} dias sem login registrado.`,
    action: "Verifique o acesso à conta e combine com o docente o próximo uso da plataforma.",
  });
  else if (teacher.classes.length && teachingGap >= 14) alerts.push({
    ...common, id: `teaching:${teacher.id}`, severity: teachingGap >= 30 ? "Alta" : "Atenção",
    title: "Sem ação pedagógica recente",
    detail: teacher.lastTeachingAction ? `${teachingGap} dias desde a última disponibilização ou correção manual.` : "Sem disponibilização ou correção manual registrada para o recorte.",
    action: "Alinhe com o docente uma atividade ou correção no próximo planejamento.",
  });
  return alerts;
}
