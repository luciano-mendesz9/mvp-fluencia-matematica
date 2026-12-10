export const periods = [4, 8, 12] as const;
export const grades = [1, 2, 3, 4, 5] as const;
export const goals = { adoption: 70, accuracy: 75 };
export const snapshot = "06/12/2026";
export type Period = (typeof periods)[number];
export type Grade = (typeof grades)[number];
export type Filters = { period: Period; school: string; grade: Grade | "all" };
export const defaultFilters: Filters = { period: 8, school: "all", grade: "all" };

export const schools = [
  { id: "gomes-de-sousa", name: "Gomes de Sousa", area: "Urbana", enrollment: 324, reach: 78, score: 78, growth: 1.15 },
  { id: "mariana-luz", name: "Mariana Luz", area: "Urbana", enrollment: 286, reach: 86, score: 82, growth: 1.35 },
  { id: "joao-da-silva", name: "João da Silva", area: "Rural", enrollment: 217, reach: 65, score: 71, growth: 1.05 },
  { id: "joao-castelo", name: "João Castelo", area: "Urbana", enrollment: 308, reach: 73, score: 75, growth: 1.15 },
  { id: "osvaldo-dias", name: "Osvaldo Dias", area: "Rural", enrollment: 193, reach: 49, score: 68, growth: -0.95 },
  { id: "orlando-mota", name: "Orlando Mota", area: "Urbana", enrollment: 257, reach: 82, score: 80, growth: 1.25 },
  { id: "raimunda-gomes-rodrigues", name: "Raimunda Gomes Rodrigues", area: "Rural", enrollment: 244, reach: 76, score: 74, growth: 1.3 },
  { id: "santa-luzia", name: "Santa Luzia", area: "Rural", enrollment: 174, reach: 52, score: 65, growth: 0.5 },
  { id: "tranquedo-neves", name: "Tranquedo Neves", area: "Urbana", enrollment: 301, reach: 72, score: 78, growth: 0.85 },
] as const;
export type School = (typeof schools)[number];

const end = Date.UTC(2026, 11, 6);
const day = 86_400_000;
const shortDate = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
const numberFormat = new Intl.NumberFormat("pt-BR");
const rateFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

export const number = (value: number) => numberFormat.format(value);
export const rate = (value: number) => rateFormat.format(value);
export const percent = (value: number) => `${rate(value)}%`;
export const change = (value: number, unit = "p.p.") => `${value > 0 ? "+" : ""}${rate(value)} ${unit}`;
export const rangeLabel = (period: Period, previous = false) => {
  const stop = end - (previous ? period * 7 * day : 0);
  return `${fullDate.format(stop - (period * 7 - 1) * day)} a ${fullDate.format(stop)}`;
};
export const gradeLabel = (grade: Filters["grade"]) => grade === "all" ? "Todos os anos" : `${grade}º ano`;
const ratio = (total: number, base: number) => base ? Math.round(total / base * 1000) / 10 : 0;
const difference = (current: number, previous: number) => Math.round((current - previous) * 10) / 10;
const fit = (value: number) => Math.max(15, Math.min(96, value));
const wave = [-1, 1, -3, 0, 3, -2, 2, -1, 1, 0, 4, -2];

const skillDefinitions = [
  { name: "Números e operações", hint: "Composição, adição e subtração", offset: 10 },
  { name: "Multiplicação e divisão", hint: "Cálculo e resolução de problemas", offset: 4 },
  { name: "Grandezas e medidas", hint: "Tempo, comprimento e valores", offset: -1 },
  { name: "Geometria", hint: "Figuras e localização espacial", offset: 1 },
  { name: "Resolução de problemas", hint: "Interpretação e estratégia de cálculo", offset: -10 },
] as const;
const resourceNames = ["Contra o Tempo", "Tabuada Flash", "Vida Matemática", "Outras atividades"];
const deviceNames = ["Celular", "Computador", "Tablet"];

function split(total: number, weights: number[]) {
  let remaining = total;
  return weights.map((weight, index) => {
    const part = index === weights.length - 1 ? remaining : Math.floor(total * weight / 100);
    remaining -= part;
    return part;
  });
}

function makeWeek(school: School, schoolIndex: number, grade: Grade, students: number, teachers: number, week: number) {
  const noise = wave[(week + schoolIndex * 2 + grade) % wave.length];
  const trend = (week - 23) * school.growth;
  const active = Math.round(students * fit(school.reach + trend + noise + (grade - 3) * 2) / 100);
  const activeTeachers = Math.max(1, Math.round(teachers * fit(school.reach + 10 + trend / 2 + noise) / 100));
  const sessions = Math.round(active * (2.2 + (week + grade + schoolIndex) % 5 / 4));
  const assignments = activeTeachers * (1 + (schoolIndex + grade + week) % 3);
  const submitted = Math.round(active * (2.1 + (week + schoolIndex) % 4 / 4));
  const corrected = submitted * (6 + grade);
  const score = school.score + trend * 0.63 + noise - (grade - 3) * 1.4;
  const skills = split(corrected, [25, 23, 17, 15, 20]).map((total, index) => ({
    total, correct: Math.round(total * fit(score + skillDefinitions[index].offset) / 100),
  }));
  const flash = 18 + (grade - 1) * 4;
  const mobile = school.area === "Rural" ? 73 : 59;
  return { active, activeTeachers, sessions, assignments, submitted, skills,
    resources: split(sessions, [36, flash, 17, 47 - flash]),
    devices: split(sessions, [mobile, 90 - mobile, 10]),
  };
}

const cohorts = schools.flatMap((school, schoolIndex) => {
  const enrollments = split(school.enrollment, [21, 20, 19, 20, 20]);
  return grades.map(grade => {
    const students = enrollments[grade - 1];
    const classes = Math.ceil(students / 27);
    const teachers = classes + (grade % 2);
    return { school, grade, students, classes, teachers,
      weeks: Array.from({ length: 24 }, (_, week) => makeWeek(school, schoolIndex, grade, students, teachers, week)),
    };
  });
});

function totals(group: typeof cohorts, start: number, length: number) {
  const total = {
    students: 0, classes: 0, teachers: 0, active: 0, activeTeachers: 0, sessions: 0, assignments: 0, submitted: 0,
    skills: skillDefinitions.map(skill => ({ name: skill.name, hint: skill.hint, correct: 0, total: 0, accuracy: 0 })),
    resources: resourceNames.map(name => ({ name, count: 0 })),
    devices: deviceNames.map(name => ({ name, count: 0 })),
  };
  for (const cohort of group) {
    const weeks = cohort.weeks.slice(start, start + length);
    total.students += cohort.students;
    total.classes += cohort.classes;
    total.teachers += cohort.teachers;
    // Os conjuntos simulados de usuários ativos de uma turma são prefixos do mesmo cadastro.
    total.active += Math.max(...weeks.map(week => week.active));
    total.activeTeachers += Math.max(...weeks.map(week => week.activeTeachers));
    for (const week of weeks) {
      total.sessions += week.sessions;
      total.assignments += week.assignments;
      total.submitted += week.submitted;
      total.skills.forEach((skill, index) => {
        skill.correct += week.skills[index].correct;
        skill.total += week.skills[index].total;
      });
      total.resources.forEach((resource, index) => { resource.count += week.resources[index]; });
      total.devices.forEach((device, index) => { device.count += week.devices[index]; });
    }
  }
  total.skills.forEach(skill => { skill.accuracy = ratio(skill.correct, skill.total); });
  const corrected = total.skills.reduce((sum, skill) => sum + skill.total, 0);
  const correct = total.skills.reduce((sum, skill) => sum + skill.correct, 0);
  return { ...total, correct, corrected, adoption: ratio(total.active, total.students), accuracy: ratio(correct, corrected) };
}

export type Totals = ReturnType<typeof totals>;
export type SchoolStatus = "priority" | "watch" | "on-track";
export const statuses: Record<SchoolStatus, string> = { priority: "Prioridade", watch: "Em atenção", "on-track": "No ritmo" };

export type AlertCategory = "Acesso" | "Aprendizagem";
export type Alert = {
  id: string; school: School; category: AlertCategory; severity: "priority" | "watch"; title: string; summary: string; action: string;
};

function schoolAlerts(school: School, current: Totals, prior: Totals, period: Period, grade: Filters["grade"]): Alert[] {
  const id = (type: string) => `${school.id}:${period}:${grade}:${type}`;
  const alerts: Alert[] = [];
  if (current.adoption < goals.adoption) {
    alerts.push({ id: id("adoption"), school, category: "Acesso", severity: current.adoption < 60 ? "priority" : "watch",
      title: "Baixa adesão à plataforma",
      summary: `${percent(current.adoption)} de alunos ativos no período, frente à meta de ${goals.adoption}%.`,
      action: "Verificar o acesso aos dispositivos e combinar com a gestão escolar uma rotina semanal de uso." });
  }
  if (current.accuracy < goals.accuracy) {
    const skill = current.skills.reduce((lowest, sample) => sample.accuracy < lowest.accuracy ? sample : lowest);
    alerts.push({ id: id("accuracy"), school, category: "Aprendizagem", severity: current.accuracy < 65 ? "priority" : "watch",
      title: "Acertos abaixo da meta",
      summary: `${percent(current.accuracy)} de acertos. Menor taxa em ${skill.name.toLowerCase()} (${percent(skill.accuracy)}).`,
      action: `Planejar uma retomada de ${skill.name.toLowerCase()} com a coordenação e acompanhar o resultado nas próximas semanas.` });
  }
  const drop = difference(current.adoption, prior.adoption);
  if (drop <= -5) alerts.push({ id: id("drop"), school, category: "Acesso", severity: drop <= -8 ? "priority" : "watch",
    title: "Queda de participação",
    summary: `${change(drop)} de adesão frente ao período anterior (${percent(prior.adoption)} → ${percent(current.adoption)}).`,
    action: "Revisar com a direção quais turmas reduziram o uso e checar se houve mudança no calendário ou na rotina de acesso." });
  return alerts;
}

export function buildDashboard(filters: Filters, fixedSchool?: string, schoolIds?: Set<string>) {
  const { period, grade } = filters;
  const selection = fixedSchool ?? filters.school;
  const scope = schools.filter(school => (selection === "all" || school.id === selection) && (!schoolIds || schoolIds.has(school.id)));
  const group = cohorts.filter(cohort => scope.includes(cohort.school) && (grade === "all" || cohort.grade === grade));
  const start = 24 - period;
  const current = totals(group, start, period);
  const previous = totals(group, start - period, period);
  const rows = scope.map(school => {
    const schoolGroup = group.filter(item => item.school.id === school.id);
    const now = totals(schoolGroup, start, period);
    const before = totals(schoolGroup, start - period, period);
    const alerts = schoolAlerts(school, now, before, period, grade);
    const status: SchoolStatus = alerts.some(alert => alert.severity === "priority") ? "priority" : alerts.length ? "watch" : "on-track";
    return { school, ...now, status, alerts, trend: difference(now.accuracy, before.accuracy), adoptionTrend: difference(now.adoption, before.adoption) };
  });
  const alerts = rows.flatMap(row => row.alerts).sort((first, second) =>
    Number(second.severity === "priority") - Number(first.severity === "priority") || first.school.name.localeCompare(second.school.name, "pt-BR"));
  return {
    current, previous, rows, alerts, period, grade,
    scope: selection === "all" ? (scope.length === schools.length ? "Rede municipal" : "Recorte da rede municipal") : scope[0]?.name ?? "Escola",
    adoptionTrend: difference(current.adoption, previous.adoption),
    accuracyTrend: difference(current.accuracy, previous.accuracy),
    sessionTrend: previous.sessions ? difference(current.sessions / previous.sessions * 100, 100) : 0,
    weeks: Array.from({ length: period }, (_, offset) => {
      const week = start + offset;
      const stats = totals(group, week, 1);
      const weekEnd = end - (23 - week) * 7 * day;
      return { label: shortDate.format(weekEnd - 6 * day),
        date: `${shortDate.format(weekEnd - 6 * day)} a ${shortDate.format(weekEnd)}`,
        active: stats.active, adoption: stats.adoption, accuracy: stats.accuracy, sessions: stats.sessions,
      };
    }),
    grades: grades.filter(year => grade === "all" || year === grade).map(year => ({
      year, ...totals(group.filter(item => item.grade === year), start, period),
    })),
  };
}

export type Dashboard = ReturnType<typeof buildDashboard>;
export type SchoolRow = Dashboard["rows"][number];
