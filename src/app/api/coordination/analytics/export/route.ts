import { reportLabels, type CoordinationReportKind } from "@/lib/coordination-analytics";
import { loadCoordinationAnalytics } from "@/lib/coordination-analytics-server";
import { coordinationCsv, coordinationPdf, coordinationReport } from "@/lib/coordination-report-export";
import { ApiError, errorResponse } from "@/lib/coordination-server";

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const kind = params.get("kind");
    const format = params.get("format");
    const data = await loadCoordinationAnalytics(params);
    if (kind === null || !Object.hasOwn(reportLabels, kind)) throw new ApiError(400, "Relatório inválido.");
    if (format !== "csv" && format !== "pdf") throw new ApiError(400, "Formato inválido.");
    const report = coordinationReport(data, kind as CoordinationReportKind);
    const content = format === "csv" ? coordinationCsv(report) : Buffer.from(await coordinationPdf(report));
    return new Response(content, { headers: {
      "Content-Type": format === "csv" ? "text/csv; charset=utf-8" : "application/pdf",
      "Content-Disposition": `attachment; filename="coordenacao-${kind}-${data.filters.year}.${format}"`,
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) { return errorResponse(error); }
}
