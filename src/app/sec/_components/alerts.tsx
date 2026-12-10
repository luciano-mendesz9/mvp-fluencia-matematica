"use client";

import Link from "next/link";
import { useState } from "react";
import { statuses, type Alert, type Dashboard } from "../_lib/data";
import { ReportButton } from "./reports";
import { useFilters, useReviewedAlerts } from "./shell";
import { Empty, PanelHead, Status } from "./ui";
import { SecIcon } from "./ui-icons";

export function AlertPreview({ alerts, schoolId }: { alerts: Alert[]; schoolId?: string }) {
  const { reviewed } = useReviewedAlerts();
  const { filters, setFilters } = useFilters();
  const open = alerts.filter(alert => !reviewed.has(alert.id));
  return <section className="sec-panel sec-alert-preview">
    <PanelHead title="Alertas prioritários" subtitle="Ocorrências em aberto no recorte" actions={<span className="sec-alert-tally">{open.length}</span>}/>
    {open.length ? <div className="sec-alert-brief-list">{open.slice(0, 3).map(alert => <Link href={`/sec/escolas/${alert.school.id}`} key={alert.id} className="sec-alert-brief">
      <span className={`sec-tile-icon ${alert.severity === "priority" ? "rose" : "amber"}`}><SecIcon name={alert.severity === "priority" ? "warning" : "bell"} size={17}/></span>
      <span><strong>{alert.title}</strong><small>{alert.school.name}</small></span><SecIcon name="chevron" size={16}/>
    </Link>)}</div> : <Empty message="Nenhum alerta aberto neste recorte." icon="check"/>}
    <Link href="/sec/alertas" className="sec-text-link sec-alert-link"
      onNavigate={schoolId ? () => setFilters({ ...filters, school: schoolId }) : undefined}>
      Abrir central de alertas <SecIcon name="arrow" size={16}/>
    </Link>
  </section>;
}

export function Alerts({ data }: { data: Dashboard }) {
  const { alerts } = data;
  const { reviewed, toggle } = useReviewedAlerts();
  const [view, setView] = useState<"open" | "reviewed" | "all">("open");
  const [severity, setSeverity] = useState("all");
  const [category, setCategory] = useState("all");
  const open = alerts.filter(alert => !reviewed.has(alert.id));
  const trackedCount = alerts.length - open.length;
  const entries = alerts.filter(alert => (view === "all" || reviewed.has(alert.id) === (view === "reviewed"))
    && (severity === "all" || alert.severity === severity) && (category === "all" || alert.category === category));
  return <>
    <div className="sec-alert-summary">
      <div><span className="sec-tile-icon rose"><SecIcon name="warning" size={20}/></span><span><strong>{open.filter(alert => alert.severity === "priority").length}</strong><small>Prioridades em aberto</small></span></div>
      <div><span className="sec-tile-icon amber"><SecIcon name="bell" size={20}/></span><span><strong>{open.filter(alert => alert.severity === "watch").length}</strong><small>Pontos de atenção em aberto</small></span></div>
      <div><span className="sec-tile-icon mint"><SecIcon name="check" size={20}/></span><span><strong>{trackedCount}</strong><small>Alertas acompanhados</small></span></div>
    </div>
    <section className="sec-panel sec-alert-center">
      <PanelHead title="Ocorrências" subtitle="Revise a evidência e registre quais alertas já foram acompanhados."
        actions={entries.length > 0 && <ReportButton data={{ ...data, alerts: entries }} kind="alerts" label="Exportar alertas"/>}/>
      <div className="sec-list-toolbar">
        <div className="sec-segments" aria-label="Situação dos alertas">
          <button type="button" aria-pressed={view === "open"} onClick={() => setView("open")}>Abertos ({open.length})</button>
          <button type="button" aria-pressed={view === "reviewed"} onClick={() => setView("reviewed")}>Acompanhados ({trackedCount})</button>
          <button type="button" aria-pressed={view === "all"} onClick={() => setView("all")}>Todos</button>
        </div>
        <label className="sec-select"><span className="sec-sr-only">Gravidade</span><select value={severity} onChange={event => setSeverity(event.target.value)}>
          <option value="all">Toda gravidade</option><option value="priority">{statuses.priority}</option><option value="watch">{statuses.watch}</option>
        </select><SecIcon name="dropdown" size={15}/></label>
        <label className="sec-select"><span className="sec-sr-only">Categoria</span><select value={category} onChange={event => setCategory(event.target.value)}>
          <option value="all">Todas as categorias</option><option value="Acesso">Acesso</option><option value="Aprendizagem">Aprendizagem</option>
        </select><SecIcon name="dropdown" size={15}/></label>
      </div>
      {entries.length ? <div className="sec-alerts-list">{entries.map(alert => <article key={alert.id} className="sec-alert-detail">
        <span className={`sec-tile-icon ${alert.severity === "priority" ? "rose" : "amber"}`}><SecIcon name="warning" size={19}/></span>
        <div className="sec-alert-content">
          <div className="sec-alert-meta"><Status status={alert.severity}/><span>{alert.category} · {alert.school.name}</span></div>
          <h3>{alert.title}</h3><p>{alert.summary}</p>
          <p className="sec-encaminhamento"><strong>Encaminhamento sugerido</strong> {alert.action}</p>
          <Link href={`/sec/escolas/${alert.school.id}`} className="sec-text-link">Ver escola <SecIcon name="arrow" size={15}/></Link>
        </div>
        <button type="button" className="sec-button secondary" onClick={() => toggle(alert.id)}>
          <SecIcon name={reviewed.has(alert.id) ? "back" : "check"} size={16}/>{reviewed.has(alert.id) ? "Reabrir alerta" : "Marcar acompanhado"}
        </button>
      </article>)}</div> : <Empty message="Nenhum alerta corresponde aos filtros." icon="check"/>}
      <p className="sec-footnote"><SecIcon name="info" size={16}/> O acompanhamento fica salvo neste navegador, por período e ano escolar.</p>
    </section>
  </>;
}
