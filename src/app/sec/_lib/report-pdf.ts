import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import type { Report } from "./reports";
import { rate } from "./data";

const violet = rgb(.32, .19, .68);
const ink = rgb(.14, .11, .22);
const muted = rgb(.34, .31, .45);
const tint = rgb(.95, .93, .99);
const width = 842;
const height = 595;
const margin = 40;

function wrap(text: string, maxWidth: number, font: PDFFont, size: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const joined = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(joined, size) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = joined;
  }
  lines.push(line);
  return lines;
}

export async function reportPdf(report: Report) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${report.title} | Fluência Matemática`);
  pdf.setSubject("Demonstração da Secretaria de Educação com dados fictícios");
  const [normal, bold] = await Promise.all([pdf.embedFont(StandardFonts.Helvetica), pdf.embedFont(StandardFonts.HelveticaBold)]);
  function newPage() {
    const page = pdf.addPage([width, height]);
    page.drawRectangle({ x: 0, y: height - 7, width, height: 7, color: violet });
    page.drawText("FLUÊNCIA MATEMÁTICA  /  SECRETARIA DE EDUCAÇÃO", { x: margin, y: height - 36, font: bold, size: 10, color: violet });
    page.drawText(report.title, { x: margin, y: height - 66, font: bold, size: 23, color: ink });
    page.drawText(`${report.scope}  |  ${report.period}  |  ${report.grade}`, { x: margin, y: height - 87, font: normal, size: 10, color: muted });
    page.drawText(`Dados fictícios para demonstração  •  Página ${pdf.getPageCount()}`, { x: margin, y: 24, font: normal, size: 9, color: muted });
    return page;
  }
  let page = newPage();
  let y = height - 117;

  function turnPage() {
    page = newPage();
    y = height - 117;
  }

  for (const table of report.tables) {
    const contentWidth = width - 2 * margin;
    const weights = table.headers.map((label, index) => label === "Encaminhamento" ? 2.8 : label === "Evidência" ? 2.1 : index === 0 && table.headers.length > 2 ? 1.6 : 1);
    const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
    const columns = weights.map(weight => contentWidth * weight / weightTotal);
    function drawRow(lines: string[][], rowHeight: number, style: "head" | "stripe" | "plain") {
      if (style !== "plain") page.drawRectangle({ x: margin, y: y - rowHeight, width: contentWidth, height: rowHeight, color: tint });
      let x = margin;
      lines.forEach((cell, index) => {
        cell.forEach((line, lineIndex) => page.drawText(line, { x: x + 8, y: y - 15 - lineIndex * 12, size: 9, font: style === "head" ? bold : normal, color: style === "head" ? violet : ink }));
        x += columns[index];
      });
      y -= rowHeight;
    }
    function heading() {
      page.drawText(table.title, { x: margin, y, font: bold, size: 13, color: ink });
      y -= 11;
      const headers = table.headers.map((label, index) => wrap(label, columns[index] - 16, bold, 9));
      drawRow(headers, 22 + (Math.max(...headers.map(cell => cell.length)) - 1) * 12, "head");
    }
    if (y < 118) turnPage();
    heading();
    if (!table.rows.length) {
      page.drawText("Nenhum registro no recorte.", { x: margin + 8, y: y - 18, font: normal, size: 9, color: muted });
      y -= 26;
    }
    for (const [rowIndex, row] of table.rows.entries()) {
      const lines = row.map((value, index) => wrap((typeof value === "number" ? rate(value) : value).replaceAll("→", "a"), columns[index] - 16, normal, 9));
      const rowHeight = 23 + (Math.max(...lines.map(cell => cell.length)) - 1) * 12;
      if (y - rowHeight < 44) {
        turnPage();
        heading();
      }
      drawRow(lines, rowHeight, rowIndex % 2 ? "stripe" : "plain");
    }
    y -= 30;
  }
  return pdf.save();
}
