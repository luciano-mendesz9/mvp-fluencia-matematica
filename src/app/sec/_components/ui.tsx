"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { change, defaultFilters, gradeLabel, grades, number, percent, periods, rangeLabel, schools, statuses,
  type Dashboard, type Filters, type School, type SchoolRow, type SchoolStatus } from "../_lib/data";
import { useFilters } from "./shell";
import { SecIcon, type SecIconName } from "./ui-icons";

export function PageTitle({ title, description, actions, back }: { title: string; description: string; actions?: ReactNode; back?: boolean }) {
  return <div className="sec-page-title">
    <div>{back && <Link className="sec-text-link sec-back" href="/sec/escolas"><SecIcon name="back" size={16}/> Todas as escolas</Link>}
      <h1>{title}</h1><p>{description}</p>
    </div>{actions}
  </div>;
}

export function FilterBar({ school }: { school?: School }) {
  const { filters, setFilters } = useFilters();
  const reset = filters.period !== defaultFilters.period || filters.grade !== defaultFilters.grade || (!school && filters.school !== defaultFilters.school);
  return <section className="sec-filters" aria-label="Filtros do painel">
    <span className="sec-filters-title"><SecIcon name="filterList" size={17}/> <span>Filtros</span></span>
    <label className="sec-select"><span className="sec-sr-only">Período</span><SecIcon name="calendar" size={16}/>
      <select value={filters.period} onChange={event => setFilters({ ...filters, period: Number(event.target.value) as Filters["period"] })}>
        {periods.map(period => <option key={period} value={period}>Últimas {period} semanas</option>)}
      </select><SecIcon name="dropdown" size={15}/>
    </label>
    {!school && <label className="sec-select"><span className="sec-sr-only">Escola</span><SecIcon name="school" size={16}/>
      <select value={filters.school} onChange={event => setFilters({ ...filters, school: event.target.value })}>
        <option value="all">Todas as escolas</option>{schools.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select><SecIcon name="dropdown" size={15}/>
    </label>}
    <label className="sec-select"><span className="sec-sr-only">Ano escolar</span><SecIcon name="classes" size={16}/>
      <select value={filters.grade} onChange={event => setFilters({ ...filters, grade: event.target.value === "all" ? "all" : Number(event.target.value) as Filters["grade"] })}>
        <option value="all">Todos os anos</option>{grades.map(grade => <option key={grade} value={grade}>{gradeLabel(grade)}</option>)}
      </select><SecIcon name="dropdown" size={15}/>
    </label>
    {reset && <button type="button" className="sec-text-link sec-clear" onClick={() => setFilters(school ? { ...defaultFilters, school: filters.school } : defaultFilters)}>Limpar</button>}
    <span className="sec-filter-range" aria-live="polite">{rangeLabel(filters.period)}</span>
  </section>;
}

export function PanelHead({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return <div className="sec-panel-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{actions}</div>;
}

export function Status({ status }: { status: SchoolStatus }) {
  return <span className={`sec-status ${status}`}><i/>{statuses[status]}</span>;
}

export function Empty({ message, icon = "search" }: { message: string; icon?: SecIconName }) {
  return <div className="sec-empty"><span><SecIcon name={icon} size={22}/></span><p>{message}</p></div>;
}

export type KpiInfo = { title: string; value: string; note: string; icon: SecIconName; tone: string; delta?: number; unit?: string };

export function KpiGrid({ items }: { items: KpiInfo[] }) {
  return <section className="sec-kpis" aria-label="Indicadores do recorte">{items.map(item => <article className="sec-kpi" key={item.title}>
    <div className="sec-kpi-top"><span className={`sec-tile-icon ${item.tone}`}><SecIcon name={item.icon} size={20}/></span>
      {item.delta !== undefined && <span title="Comparação com o período anterior de mesma duração" className={`sec-delta ${item.delta > 0 ? "positive" : item.delta < 0 ? "negative" : "neutral"}`}>
        {item.delta !== 0 && <SecIcon name={item.delta > 0 ? "trend" : "down"} size={13}/>}
        {change(item.delta, item.unit)}
      </span>}
    </div>
    <span className="sec-kpi-label">{item.title}</span>
    <strong>{item.value}</strong><small>{item.note}</small>
  </article>)}</section>;
}

export function SchoolTable({ rows }: { rows: SchoolRow[] }) {
  if (!rows.length) return <Empty message="Nenhuma escola corresponde aos filtros." />;
  return <div className="sec-table-scroll" tabIndex={0} role="region" aria-label="Indicadores por escola">
    <table className="sec-table sec-school-table"><thead><tr>
      <th scope="col">Escola</th><th scope="col">Alunos ativos</th><th scope="col">Adesão</th>
      <th scope="col">Acertos</th><th scope="col">Situação</th>
    </tr></thead><tbody>{rows.map(row => <tr key={row.school.id}>
      <th scope="row"><Link href={`/sec/escolas/${row.school.id}`} className="sec-school-link">
        <span className="sec-school-icon"><SecIcon name="school" size={17}/></span>
        <span><strong>{row.school.name}</strong><small>Zona {row.school.area.toLowerCase()}</small></span>
      </Link></th>
      <td><strong>{number(row.active)}</strong><small> de {number(row.students)}</small></td>
      <td><div className="sec-table-meter"><strong>{percent(row.adoption)}</strong><Meter value={row.adoption}/></div></td>
      <td><strong>{percent(row.accuracy)}</strong></td>
      <td><Status status={row.status}/></td>
    </tr>)}</tbody></table>
  </div>;
}

export function Meter({ value, tone = "violet" }: { value: number; tone?: string }) {
  return <span className={`sec-meter ${tone}`} aria-hidden="true"><i style={{ width: `${Math.min(value, 100)}%` }}/></span>;
}

type Metric = "adoption" | "accuracy" | "sessions";
const chartLabels: Record<Metric, string> = { adoption: "Adesão", accuracy: "Acertos", sessions: "Sessões" };

export function TrendChart({ data, metrics = ["adoption", "accuracy"] }: { data: Dashboard; metrics?: Metric[] }) {
  const [selection, setSelection] = useState<Metric | null>(null);
  const metric = selection ?? metrics[0];
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const position = selectedWeek === null ? data.weeks.length - 1 : Math.min(selectedWeek, data.weeks.length - 1);
  const week = data.weeks[position];
  const isSessions = metric === "sessions";
  const chartId = useId();
  const max = isSessions ? Math.ceil(Math.max(...data.weeks.map(item => item.sessions), 1) / 400) * 400 : 100;
  const ticks = [max, max * .75, max * .5, max * .25, 0];
  const points = data.weeks.map((item, index) => [index * 600 / (data.weeks.length - 1), 132 - item[metric] / max * 132]);
  const line = points.map(([x, y]) => `${x},${y}`).join(" ");
  const [x, y] = points[position];
  const format = isSessions ? number : percent;
  return <section className="sec-panel sec-trend">
    <PanelHead title={isSessions ? "Acessos por semana" : "Evolução semanal"}
      subtitle={isSessions ? "Sessões iniciadas na plataforma" : metric === "accuracy" ? "Taxa de acertos ao longo do período" : "Participação ao longo do período"}
      actions={metrics.length > 1 && <div className="sec-segments" aria-label="Indicador do gráfico">
        {metrics.map(item => <button key={item} aria-pressed={metric === item} onClick={() => setSelection(item)} type="button">{chartLabels[item]}</button>)}
      </div>}/>
    <div className="sec-chart-readout" aria-live="polite"><strong>{format(week[metric])}</strong><span>{chartLabels[metric]} · {week.date}</span></div>
    <div className="sec-chart">
      <div className="sec-y-labels" aria-hidden="true">{ticks.map(tick => <span key={tick}>{format(tick)}</span>)}</div>
      <div className="sec-plot">
        <svg viewBox="0 0 600 132" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id={chartId} x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#8558ef" stopOpacity=".23"/><stop offset="1" stopColor="#8558ef" stopOpacity=".02"/></linearGradient></defs>
          {ticks.map((tick, index) => <line key={tick} x1="0" x2="600" y1={index * 33} y2={index * 33} className="sec-grid-line" vectorEffect="non-scaling-stroke"/>)}
          <polygon points={`0,132 ${line} 600,132`} fill={`url(#${chartId})`}/>
          <line x1={x} x2={x} y1="0" y2="132" className="sec-focus-line" vectorEffect="non-scaling-stroke"/>
          <polyline points={line} fill="none" className="sec-data-line" vectorEffect="non-scaling-stroke"/>
        </svg>
        <span className="sec-chart-dot" style={{ left: `${x / 6}%`, top: `${y / 132 * 100}%` }} aria-hidden="true"/>
        {data.weeks.map((item, index) => <button key={item.label} type="button" className="sec-chart-point" style={{ left: `${index / (data.weeks.length - 1) * 100}%` }}
          aria-label={`${item.date}: ${format(item[metric])}`} aria-pressed={position === index} onFocus={() => setSelectedWeek(index)}
          onPointerEnter={() => setSelectedWeek(index)} onClick={() => setSelectedWeek(index)} />)}
      </div>
      <div className="sec-x-labels" aria-hidden="true">
        {data.weeks.map((item, index) => <span className={data.weeks.length > 8 && index % 2 && index !== data.weeks.length - 1 ? "sec-week-extra" : undefined}
          style={{ left: `${index / (data.weeks.length - 1) * 100}%` }} key={item.label}>{item.label}</span>)}
      </div>
    </div>
    <p className="sec-chart-caption"><span/> {isSessions ? "Total de sessões" : metric === "accuracy" ? "Acertos nas respostas corrigidas" : "Alunos ativos na semana ÷ alunos cadastrados"}</p>
  </section>;
}
