import { dashboardPeriod, loadDashboard } from "@/lib/dashboard-server";
import { dashboardCsv, dashboardPdf, exportSections, type ExportSection } from "@/lib/dashboard-export";
import { ApiError, teacherError } from "@/lib/teacher-server";

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const { report } = await loadDashboard(params.get("classId"), dashboardPeriod(params.get("period")));
    if (!report) throw new ApiError(404, "Nenhuma turma disponível.");
    const studentId = params.get("studentId");
    const student = studentId ? report.students.find(item => item.id === studentId) : undefined;
    if (studentId && !student) throw new ApiError(404, "Aluno não encontrado nesta turma.");
    const filename = `diagnostico-${report.class.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)}-${report.period}`;
    if (params.get("format") === "csv") {
      const kind = params.get("kind");
      if (kind !== "students" && kind !== "skills" && kind !== "flash" && kind !== "activities" && kind !== "student") throw new ApiError(400, "Tipo de planilha inválido.");
      if (kind === "student" && !student) throw new ApiError(400, "Selecione um aluno.");
      return new Response(dashboardCsv(report, kind, student), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}-${kind}.csv"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
    }
    if (params.get("format") === "pdf") {
      const requested = params.get("sections")?.split(",") ?? exportSections;
      if (requested.some(item => !exportSections.includes(item as ExportSection)) || requested.length === 0) throw new ApiError(400, "Seções inválidas.");
      const title = (params.get("title") ?? "Relatório de aprendizagem").trim().slice(0, 80);
      const bytes = await dashboardPdf(report, { title, sections: requested as ExportSection[], student });
      return new Response(Buffer.from(bytes), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${filename}${student ? "-aluno" : ""}.pdf"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
    }
    throw new ApiError(400, "Formato inválido.");
  } catch (error) { return teacherError(error); }
}
