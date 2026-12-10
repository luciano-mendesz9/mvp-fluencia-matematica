"use client";

import { useRef, useState } from "react";
import { number, rate, type Dashboard } from "../_lib/data";
import { makeReport, reportCsv, reportOptions, type Report, type ReportKind } from "../_lib/reports";
import { useReviewedAlerts } from "./shell";
import { Empty, PanelHead } from "./ui";
import { SecIcon } from "./ui-icons";

function DownloadButtons({ report }: { report: Report }) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  async function download(format: "csv" | "pdf") {
    setFeedback("");
    setBusy(true);
    try {
      let file: Blob;
      if (format === "pdf") {
        const { reportPdf } = await import("../_lib/report-pdf");
        const bytes = await reportPdf(report);
        file = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      } else {
        file = new Blob([reportCsv(report)], { type: "text/csv;charset=utf-8" });
      }
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `fluencia-secretaria-${report.kind}.${format}`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setFeedback(`Download do ${format.toUpperCase()} iniciado.`);
    } catch {
      setFeedback("Falha ao gerar o arquivo. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return <div>
    <div className="sec-download-buttons">
      <button className="sec-button secondary" type="button" disabled={busy} onClick={() => void download("csv")}><SecIcon name="download" size={17}/> Baixar CSV</button>
      <button className="sec-button primary" type="button" disabled={busy} onClick={() => void download("pdf")}><SecIcon name="download" size={17}/> Baixar PDF</button>
    </div>
    <span className="sec-download-feedback" role="status">{busy ? "Preparando arquivo…" : feedback}</span>
  </div>;
}

export function ReportButton({ data, kind = "executive", label = "Exportar relatório" }: { data: Dashboard; kind?: ReportKind; label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { reviewed } = useReviewedAlerts();
  const report = makeReport(kind, data, reviewed);
  return <>
    <button className="sec-button primary" type="button" onClick={() => dialog.current?.showModal()}>
      <SecIcon name="download" size={17}/> {label}
    </button>
    <dialog className="sec-dialog" ref={dialog} aria-label="Exportar relatório">
      <div className="sec-dialog-head">
        <span className="sec-tile-icon violet"><SecIcon name="download" size={21}/></span>
        <button type="button" className="sec-icon-button" aria-label="Fechar exportação" onClick={() => dialog.current?.close()}><SecIcon name="close" size={20}/></button>
      </div>
      <h2>{report.title}</h2>
      <p>{report.scope} · {report.grade}<br/>{report.period}</p>
      <DownloadButtons report={report}/>
    </dialog>
  </>;
}

export function Reports({ data }: { data: Dashboard }) {
  const [kind, setKind] = useState<ReportKind>("executive");
  const { reviewed } = useReviewedAlerts();
  const report = makeReport(kind, data, reviewed);
  return <>
    <section className="sec-report-options" aria-label="Tipos de relatório">{reportOptions.map(item =>
      <button className="sec-report-option" key={item.id} type="button" aria-pressed={kind === item.id} onClick={() => setKind(item.id)}>
        <span className="sec-tile-icon violet"><SecIcon name={item.icon} size={22}/></span>
        <strong>{item.title}</strong><small>{item.description}</small>
      </button>)}
    </section>
    <section className="sec-panel sec-report-preview">
      <PanelHead title={report.title} subtitle={`${report.scope} · ${report.grade} · ${report.period}`} actions={<DownloadButtons report={report}/>}/>
      {report.tables.map(table => <section key={table.title} className="sec-report-table">
        <h3>{table.title} <span>{number(table.rows.length)}</span></h3>
        {table.rows.length ? <div className="sec-table-scroll" tabIndex={0} role="region" aria-label={table.title}><table className="sec-table">
          <thead><tr>{table.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
          <tbody>{table.rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => {
            const value = typeof cell === "number" ? rate(cell) : cell;
            return cellIndex === 0 ? <th key={cellIndex} scope="row">{value}</th> : <td key={cellIndex}>{value}</td>;
          })}</tr>)}</tbody>
        </table></div> : <Empty message="Nenhum registro no recorte selecionado." icon="activities"/>}
      </section>)}
      <p className="sec-footnote"><SecIcon name="info" size={16}/> A prévia e os arquivos usam os dados fictícios do recorte selecionado.</p>
    </section>
  </>;
}
