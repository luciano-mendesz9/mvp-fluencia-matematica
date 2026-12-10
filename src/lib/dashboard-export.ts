import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { DashboardReport, StudentInsight } from "@/lib/dashboard-analytics";
import { gameTitle } from "@/lib/game-catalog";

export type ExportSection = "overview" | "students" | "skills" | "flash";
export const exportSections: ExportSection[] = ["overview", "students", "skills", "flash"];
const display = (value: number | null, suffix = "%") => value === null ? "Sem dados" : `${value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}${suffix}`;
const score = (correct: number, total: number) => `${correct}/${total}`;
const date = (value: string) => new Date(value).toLocaleDateString("pt-BR", { timeZone: "UTC" });
const status: Record<string, string> = { consolidado: "Consolidando", em_desenv: "Em desenvolvimento", atencao: "Atenção", amostra_pequena: "Amostra pequena", sem_dados: "Sem dados", inactive: "Inativo" };
const difficulty: Record<string, string> = { EASY: "Básico", MEDIUM: "Médio", HARD: "Avançado" };
const operation: Record<string, string> = { "+": "Soma", "-": "Subtração", "*": "Multiplicação", "/": "Divisão" };

export function csvCell(value: string | number | null) {
  let content = String(value ?? "");
  if (typeof value === "string" && /^[\s]*[=+\-@\t\r]/.test(content)) content = `'${content}`;
  return `"${content.replaceAll('"', '""')}"`;
}
export function dashboardCsv(report: DashboardReport, kind: "students" | "skills" | "flash" | "activities" | "student", student?: StudentInsight) {
  const rows: (string | number | null)[][] = [];
  if (kind === "students") {
    rows.push(["Aluno", "Situação", "Status de habilidades", "Acertos", "Respostas corrigidas", "Taxa de acerto (%)", "Envios", "Participação (%)", "Variação recente (p.p.)", "Selos", "XP"]);
    for (const item of report.students) rows.push([item.name, item.active ? "Ativo" : "Inativo", status[item.status], item.score.correct, item.score.total, item.score.accuracy, item.submitted, item.participation, item.trend.delta, item.badges.join(", "), item.xp]);
  } else if (kind === "skills") {
    rows.push(["Dimensão", "Habilidade", "Status", "Acertos", "Erros", "Pendentes", "Respostas corrigidas", "Taxa de acerto (%)", "Atividades"]);
    for (const [dimension, items] of [["Assunto", student?.topics ?? report.topics], ["Nível", student?.difficulty ?? report.difficulty]] as const)
      for (const item of items) rows.push([dimension, difficulty[item.name] ?? item.name, status[item.status], item.correct, item.incorrect, item.pending, item.total, item.accuracy, item.activities]);
  } else if (kind === "flash") {
    rows.push(["Dimensão", "Habilidade", "Status", "Acertos", "Erros", "Respostas corrigidas", "Taxa de acerto (%)", "Tempo médio (s)", "Atividades"]);
    for (const [dimension, items] of [["Operação", student?.operations ?? report.operations], ["Tabuada", student?.tables ?? report.tables], ["Nível", student?.levels ?? report.levels]] as const) {
      for (const item of items) rows.push([dimension, difficulty[item.name] ?? operation[item.name] ?? item.name, status[item.status], item.correct, item.incorrect, item.total, item.accuracy, item.elapsedAverageMs === null ? null : Math.round(item.elapsedAverageMs / 100) / 10, item.activities]);
    }
  } else if (kind === "activities") {
    rows.push(["Atividade", "Jogo", "Abertura", "Envios", "Participação (%)", "Acertos", "Respostas corrigidas", "Taxa de acerto (%)"]);
    for (const item of report.timeline) rows.push([item.title, gameTitle(item.game), date(item.date), item.submissions, item.participation, item.correct, item.total, item.accuracy]);
  } else {
    if (!student) throw new Error("Aluno obrigatório.");
    rows.push(["Aluno", "Atividade", "Jogo", "Envio", "Acertos", "Respostas corrigidas", "Taxa de acerto (%)", "Tempo médio (s)"]);
    for (const item of student.history) rows.push([student.name, item.title, gameTitle(item.game), date(item.date), item.correct, item.total, item.accuracy, item.elapsedAverageMs === null ? null : Math.round(item.elapsedAverageMs / 100) / 10]);
  }
  return `\uFEFF${rows.map(row => row.map(csvCell).join(";")).join("\r\n")}\r\n`;
}

const ink = rgb(0.17, 0.15, 0.27);
const muted = rgb(0.45, 0.43, 0.55);
const purple = rgb(0.39, 0.26, 0.79);
const light = rgb(0.95, 0.94, 0.99);
const width = 595;
const height = 842;
const margin = 45;
function safe(value: string) { return value.replace(/[–—]/g, "-").replace(/[•→↑↓]/g, "·").replace(/[^\x20-\x7e\u00a0-\u00ff]/g, " "); }
function truncate(value: string, font: PDFFont, size: number, maxWidth: number) {
  const original = safe(value);
  if (font.widthOfTextAtSize(original, size) <= maxWidth) return original;
  let length = original.length;
  while (length > 0 && font.widthOfTextAtSize(`${original.slice(0, length)}...`, size) > maxWidth) length--;
  return `${original.slice(0, length)}...`;
}

export async function dashboardPdf(report: DashboardReport, options: { title: string; sections: ExportSection[]; student?: StudentInsight }) {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page: PDFPage;
  let y = 0;
  const newPage = () => {
    page = pdf.addPage([width, height]); y = height - margin;
    page.drawRectangle({ x: 0, y: height - 12, width, height: 12, color: purple });
    page.drawText("FLUÊNCIA MATEMÁTICA  /  DIAGNÓSTICO PEDAGÓGICO", { x: margin, y: 25, size: 8, font: bold, color: muted });
    page.drawText(String(pdf.getPageCount()), { x: width - margin, y: 25, size: 8, font: regular, color: muted });
  };
  const ensure = (needed: number) => { if (y - needed < 52) newPage(); };
  const text = (value: string, size = 10, color = ink, font = regular, x = margin, maxWidth = width - 2 * margin) => {
    page.drawText(truncate(value, font, size, maxWidth), { x, y, size, font, color }); y -= size + 8;
  };
  const heading = (value: string) => { ensure(55); y -= 8; page.drawRectangle({ x: margin, y: y - 3, width: 4, height: 20, color: purple }); text(value, 16, ink, bold, margin + 13); y -= 7; };
  const row = (cells: string[], columnWidths: number[], shade = false) => {
    ensure(29);
    if (shade) page.drawRectangle({ x: margin, y: y - 9, width: width - 2 * margin, height: 26, color: light });
    let x = margin + 7;
    cells.forEach((cell, index) => { page.drawText(truncate(cell, regular, 9, columnWidths[index] - 14), { x, y, size: 9, font: regular, color: ink }); x += columnWidths[index]; });
    y -= 27;
  };
  const bar = (label: string, value: number | null, caption: string) => {
    ensure(34); text(`${label}  ${caption}`, 9, ink, regular); y += 3;
    page.drawRectangle({ x: margin, y, width: 340, height: 8, color: light });
    if (value !== null) page.drawRectangle({ x: margin, y, width: Math.max(0, Math.min(340, 340 * value / 100)), height: 8, color: purple });
    y -= 21;
  };
  newPage();
  text(options.title || "Relatório de aprendizagem", 23, ink, bold);
  text(`${report.class.name} · ${report.class.gradeYear}º ano · ${report.class.academicYear} · ${report.class.shift}`, 11, muted);
  text(`Gerado em ${new Date(report.generatedAt).toLocaleString("pt-BR", { timeZone: "America/Fortaleza" })} · Período: ${report.period === "all" ? "todo o histórico" : `últimos ${report.period} dias`}`, 9, muted);
  if (options.student) text(`Aluno: ${options.student.name}`, 11, purple, bold);
  y -= 10;
  const overviewScore = options.student?.score ?? { accuracy: report.metrics.accuracy, correct: report.metrics.correct, total: report.metrics.correct + report.metrics.incorrect };
  if (options.sections.includes("overview")) {
    heading("Visão geral");
    text(`Acertos: ${score(overviewScore.correct, overviewScore.total)} (${display(overviewScore.accuracy)})`, 12, ink, bold);
    if (options.student) {
      text(`Envios: ${options.student.submitted}/${report.metrics.activities} · Participação: ${display(options.student.participation)} · XP: ${options.student.xp}`, 10);
      text(`Status: ${status[options.student.status]} · Selos: ${options.student.badges.join(", ") || "nenhum"}`, 10);
      text(`Tendência: ${options.student.trend.delta === null ? "dados insuficientes" : `${options.student.trend.delta > 0 ? "+" : ""}${options.student.trend.delta} pontos percentuais`}`, 10);
    } else {
      text(`Alunos ativos: ${report.metrics.activeStudents} · Atividades: ${report.metrics.activities} · Envios: ${report.metrics.submissions}/${report.metrics.expected}`, 10);
      text(`Participação: ${display(report.metrics.participation)} (meta ${report.goals.participation}%) · Acerto: meta ${report.goals.accuracy}%`, 10);
      text(`Média por aluno: ${display(report.metrics.averageStudentAccuracy)} · Mediana: ${display(report.metrics.medianStudentAccuracy)} · Desvio padrão: ${display(report.metrics.standardDeviation, " p.p.")}`, 10);
      text(`Na meta de acerto: ${report.metrics.atGoal}/${report.metrics.evidenceStudents} alunos com evidência suficiente`, 10);
      text(`Tendência: ${report.trend.delta === null ? "dados insuficientes" : `${report.trend.delta > 0 ? "+" : ""}${report.trend.delta} p.p. em ${gameTitle(report.trend.game!)}`}`, 10);
    }
    y -= 4;
    text("Acerto considera somente respostas corrigidas. Tendência exige 4 atividades do mesmo jogo, com ao menos 5 respostas cada.", 8, muted);
  }
  if (options.sections.includes("skills")) {
    heading("Habilidades por assunto");
    const topics = options.student?.topics ?? report.topics;
    if (!topics.length) text("Ainda não há respostas para analisar.", 10, muted);
    for (const item of topics.slice(0, 25)) bar(item.name, item.accuracy, `${score(item.correct, item.total)} · ${status[item.status]}`);
    text("Por nível das questões", 11, ink, bold);
    for (const item of options.student?.difficulty ?? report.difficulty) bar(difficulty[item.name] ?? item.name, item.accuracy, `${score(item.correct, item.total)} · ${status[item.status]}`);
  }
  if (options.sections.includes("flash")) {
    heading("Tabuada Flash");
    const operations = options.student?.operations ?? report.operations;
    const tables = options.student?.tables ?? report.tables;
    text("Por operação", 11, ink, bold);
    for (const item of operations) bar(operation[item.name] ?? item.name, item.accuracy, `${score(item.correct, item.total)} · ${status[item.status]}`);
    text("Tabuadas de 2 a 12", 11, ink, bold);
    for (const item of tables) bar(`Tabuada do ${item.name}`, item.accuracy, `${score(item.correct, item.total)} · ${status[item.status]}`);
    text("Por nível", 11, ink, bold);
    for (const item of options.student?.levels ?? report.levels) bar(difficulty[item.name] ?? item.name, item.accuracy, `${score(item.correct, item.total)} · ${status[item.status]}`);
  }
  if (options.sections.includes("students")) {
    heading(options.student ? "Histórico de atividades" : "Alunos da turma");
    if (options.student) {
      row(["Atividade", "Jogo", "Data", "Acertos"], [210, 130, 75, 90], true);
      for (const [index, item] of options.student.history.entries()) row([item.title, gameTitle(item.game), date(item.date), `${score(item.correct, item.total)} · ${display(item.accuracy)}`], [210, 130, 75, 90], index % 2 === 1);
    } else {
      row(["Aluno", "Status", "Acerto", "Envios", "Selos"], [165, 120, 65, 55, 100], true);
      for (const [index, item] of report.students.entries()) row([item.name, status[item.status], display(item.score.accuracy), String(item.submitted), item.badges.join(", ")], [165, 120, 65, 55, 100], index % 2 === 1);
    }
  }
  ensure(65); y -= 15;
  text("Leitura pedagógica: amostras pequenas e diferenças entre jogos exigem interpretação do professor.", 8, muted);
  text("Tempo de resposta é contextual; XP e selos não são medida de domínio matemático.", 8, muted);
  return pdf.save();
}
