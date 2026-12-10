import "server-only";

import { StandardFonts, PDFDocument, rgb } from "pdf-lib";
import { csvCell } from "@/lib/dashboard-export";
import { percentage, reportDate, reportLabels, type CoordinationAnalytics, type CoordinationReportKind } from "@/lib/coordination-analytics";

type Cell = string | number;
export function coordinationReport(data: CoordinationAnalytics, kind: CoordinationReportKind) {
  const table = {
    turmas: () => ({
      headers: ["Turma", "Turno", "Alunos ativos", "Com login", "Com envio", "Participação", "Atividades", "Envios", "Acertos"],
      rows: data.rows.map(row => [row.name, row.shift, row.students, row.logins, row.participants, percentage(row.participants, row.students), row.activities, row.submissions, percentage(row.correct, row.graded)]),
    }),
    aprendizagem: () => ({
      headers: ["Assunto", "Corrigidas", "Acertos", "Taxa de acertos"],
      rows: data.skills.map(row => [row.topic, row.graded, row.correct, percentage(row.correct, row.graded)]),
    }),
    docentes: () => ({
      headers: ["Docente", "Turmas", "Último login", "Última ação pedagógica", "Logins", "Atividades", "Correções manuais"],
      rows: data.teachers.map(row => [row.name, row.classes.join(", ") || "Sem turma no recorte", row.lastLogin ? reportDate(row.lastLogin) : "Sem registro", row.lastTeachingAction ? reportDate(row.lastTeachingAction) : "Sem registro", row.logins, row.activities, row.reviews]),
    }),
    alertas: () => ({
      headers: ["Prioridade", "Grupo", "Alerta", "Referência", "Evidência", "Encaminhamento"],
      rows: data.alerts.map(row => [row.severity, row.kind, row.title, row.subject, row.detail, row.action]),
    }),
  }[kind]();
  const scoped = data.filters.classId ? data.rows[0] : null;
  return {
    school: data.school, heading: reportLabels[kind], scope: scoped ? `${scoped.name} · ${scoped.shift}` : "Todas as turmas do ano letivo",
    year: data.filters.year, window: `${reportDate(data.start)} a ${reportDate(data.end)}`, ...table,
  };
}

type Report = ReturnType<typeof coordinationReport>;

export function coordinationCsv(report: Report) {
  const rows: Cell[][] = [
    [report.heading], ["Escola", report.school], ["Abrangência", report.scope],
    ["Ano letivo", report.year], ["Período", report.window], [], report.headers, ...report.rows,
  ];
  return `\uFEFF${rows.map(row => row.map(csvCell).join(";")).join("\r\n")}\r\n`;
}

export async function coordinationPdf(report: Report) {
  const pdf = await PDFDocument.create();
  const [normal, bold] = await Promise.all([pdf.embedFont(StandardFonts.Helvetica), pdf.embedFont(StandardFonts.HelveticaBold)]);
  const glyphs = new Set(normal.getCharacterSet());
  const safe = (text: Cell) => Array.from(String(text).replace(/\s+/g, " ")).map(char => glyphs.has(char.codePointAt(0)!) ? char : "?").join("");
  const purple = rgb(.30, .22, .65);
  const textColor = rgb(.12, .17, .29);
  const fill = rgb(.93, .94, .99);
  const dimensions = [842, 595] as [number, number];
  const margin = 38;
  const available = dimensions[0] - margin * 2;
  const fontSize = 9;
  const weights = report.headers.map((header, index) => index === 0 ? 1.4 : /Evidência|Encaminhamento/.test(header) ? 2 : 1);
  const sum = weights.reduce((acc, weight) => acc + weight, 0);
  const columns = weights.map(weight => available * weight / sum);
  let page = pdf.addPage(dimensions);
  let y = 0;

  function drawRow(row: Cell[], heading = false, shaded = false) {
    const font = heading ? bold : normal;
    const wrapped = row.map((value, column) => {
      const limit = columns[column] - 15;
      const lines: string[] = [];
      let line = "";
      for (const char of safe(value)) {
        if (line && font.widthOfTextAtSize(line + char, fontSize) > limit) {
          const space = line.lastIndexOf(" ");
          lines.push(space > 0 ? line.slice(0, space) : line);
          line = space > 0 ? line.slice(space + 1) : "";
        }
        line += char;
      }
      lines.push(line);
      return lines;
    });
    const rowHeight = 12 + Math.max(...wrapped.map(lines => lines.length)) * 11;
    if (!heading && y - rowHeight < 45) {
      page = pdf.addPage(dimensions);
      header();
    }
    if (heading || shaded) page.drawRectangle({ x: margin, y: y - rowHeight, width: available, height: rowHeight, color: fill });
    let x = margin;
    wrapped.forEach((lines, i) => {
      lines.forEach((line, j) => page.drawText(line.trim(), { x: x + 7, y: y - 13 - j * 11, size: fontSize, font, color: heading ? purple : textColor }));
      x += columns[i];
    });
    y -= rowHeight;
  }

  function header() {
    page.drawRectangle({ x: 0, y: 588, width: 842, height: 7, color: purple });
    page.drawText("FLUÊNCIA MATEMÁTICA  /  COORDENAÇÃO ESCOLAR", { x: margin, y: 555, size: 10, font: bold, color: purple });
    page.drawText(report.heading, { x: margin, y: 524, size: 23, font: bold, color: textColor });
    page.drawText(safe(report.school), { x: margin, y: 504, size: 11, font: bold, color: textColor });
    page.drawText(safe(`${report.scope}  |  ${report.year}  |  ${report.window}`), { x: margin, y: 487, size: 10, font: normal, color: textColor });
    page.drawText(`Página ${pdf.getPageCount()}`, { x: margin, y: 24, size: 9, font: normal, color: purple });
    y = 470;
    drawRow(report.headers, true);
  }
  pdf.setTitle(report.heading);
  header();
  if (!report.rows.length) page.drawText("Nenhum registro no recorte.", { x: margin + 7, y: y - 15, size: 9, font: normal, color: textColor });
  report.rows.forEach((row, index) => drawRow(row, false, index % 2 === 1));
  return pdf.save();
}
