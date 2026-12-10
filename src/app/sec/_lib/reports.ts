import { gradeLabel, rangeLabel, statuses, type Dashboard } from "./data";

export const reportOptions = [
  { id: "executive", title: "Panorama executivo", description: "Compare adesão, acertos e situação das escolas.", icon: "overview" },
  { id: "learning", title: "Aprendizagem", description: "Veja resultados por habilidade e ano escolar.", icon: "book" },
  { id: "usage", title: "Uso e acessos", description: "Acompanhe alunos ativos, sessões e participação docente.", icon: "pulse" },
  { id: "alerts", title: "Alertas da rede", description: "Registre prioridades e encaminhamentos sugeridos.", icon: "bell" },
] as const;

export type ReportKind = (typeof reportOptions)[number]["id"];
type Cell = string | number;
type Table = { title: string; headers: string[]; rows: Cell[][] };
export type Report = { kind: ReportKind; title: string; scope: string; period: string; grade: string; tables: Table[] };

export function makeReport(kind: ReportKind, data: Dashboard, reviewed: Set<string>): Report {
  const report = {
    kind, title: reportOptions.find(option => option.id === kind)!.title,
    scope: data.scope, period: rangeLabel(data.period), grade: gradeLabel(data.grade),
  };
  const current = data.current;
  const tables: Record<ReportKind, () => Table[]> = {
    executive: () => [
      { title: "Indicadores do recorte", headers: ["Indicador", "Valor"], rows: [
        ["Escolas", data.rows.length], ["Alunos cadastrados", current.students], ["Alunos ativos", current.active],
        ["Adesão (%)", current.adoption], ["Acertos (%)", current.accuracy], ["Respostas corrigidas", current.corrected],
        ["Alertas abertos", data.alerts.filter(alert => !reviewed.has(alert.id)).length],
      ] },
      { title: "Escolas", headers: ["Escola", "Zona", "Cadastrados", "Ativos", "Adesão (%)", "Acertos (%)", "Situação"],
        rows: data.rows.map(row => [row.school.name, row.school.area, row.students, row.active, row.adoption, row.accuracy, statuses[row.status]]) },
    ],
    learning: () => [
      { title: "Resultados por habilidade", headers: ["Habilidade", "Acertos", "Corrigidas", "Acertos (%)"],
        rows: current.skills.map(row => [row.name, row.correct, row.total, row.accuracy]) },
      { title: "Resultados por ano", headers: ["Ano escolar", "Envios", "Acertos", "Corrigidas", "Acertos (%)"],
        rows: data.grades.map(row => [gradeLabel(row.year), row.submitted, row.correct, row.corrected, row.accuracy]) },
    ],
    usage: () => [
      { title: "Uso por escola", headers: ["Escola", "Cadastrados", "Alunos ativos", "Docentes ativos", "Adesão (%)", "Sessões", "Ativ. publicadas"],
        rows: data.rows.map(row => [row.school.name, row.students, row.active, row.activeTeachers, row.adoption, row.sessions, row.assignments]) },
      { title: "Sessões por recurso", headers: ["Recurso", "Sessões"], rows: current.resources.map(row => [row.name, row.count]) },
      { title: "Sessões por dispositivo", headers: ["Dispositivo", "Sessões"], rows: current.devices.map(row => [row.name, row.count]) },
    ],
    alerts: () => [
      { title: "Ocorrências no recorte", headers: ["Escola", "Gravidade", "Categoria", "Alerta", "Situação", "Evidência", "Encaminhamento"],
        rows: data.alerts.map(alert => [alert.school.name, statuses[alert.severity], alert.category, alert.title, reviewed.has(alert.id) ? "Acompanhado" : "Aberto", alert.summary, alert.action]) },
    ],
  };
  return { ...report, tables: tables[kind]() };
}

function csvCell(value: Cell) {
  let cell = typeof value === "number" ? String(value).replace(".", ",") : value;
  if (typeof value === "string" && /^[\s]*[=+\-@\t\r]/.test(cell)) cell = "'" + cell;
  return `"${cell.replaceAll('"', '""')}"`;
}

export function reportCsv(report: Report) {
  const rows: Cell[][] = [[report.title], ["Origem", "Dados fictícios"], ["Abrangência", report.scope], ["Período", report.period], ["Ano escolar", report.grade]];
  for (const table of report.tables) rows.push([], [table.title], table.headers, ...table.rows);
  return `\uFEFF${rows.map(row => row.map(csvCell).join(";")).join("\r\n")}\r\n`;
}
