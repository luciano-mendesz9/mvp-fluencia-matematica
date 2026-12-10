"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { buildDashboard, goals, gradeLabel, number, percent, rangeLabel, statuses, type Dashboard, type School, type SchoolStatus } from "../_lib/data";
import { AlertPreview, Alerts } from "./alerts";
import { ReportButton, Reports } from "./reports";
import { useFilters, useReviewedAlerts } from "./shell";
import { FilterBar, KpiGrid, Meter, PageTitle, PanelHead, SchoolTable, Status, TrendChart } from "./ui";
import { SecIcon } from "./ui-icons";

export type View = "overview" | "schools" | "school" | "learning" | "usage" | "alerts" | "reports";

const headings: Record<Exclude<View, "school">, { title: string; description: string }> = {
  overview: { title: "Visão geral da rede", description: "Acompanhe a adesão, a aprendizagem e as prioridades da rede municipal." },
  schools: { title: "Escolas da rede", description: "Compare os indicadores das unidades e abra a ficha de cada escola." },
  learning: { title: "Aprendizagem", description: "Acompanhe a evolução dos acertos e identifique habilidades que precisam de reforço." },
  usage: { title: "Uso e acessos", description: "Veja quem usa a plataforma, quais recursos utiliza e como o acesso evolui." },
  alerts: { title: "Central de alertas", description: "Priorize o apoio às escolas com base em sinais de uso e aprendizagem." },
  reports: { title: "Relatórios da rede", description: "Consulte, filtre e baixe demonstrativos para reuniões e acompanhamento da rede." },
};

export function SecretaryDashboard({ view, school }: { view: View; school?: School }) {
  const { filters } = useFilters();
  const schoolId = school?.id;
  const data = useMemo(() => buildDashboard(filters, schoolId), [filters, schoolId]);
  const title = view === "school" && school
    ? { title: school.name, description: `Zona ${school.area.toLowerCase()} · Indicadores da unidade escolar` }
    : headings[view as Exclude<View, "school">];

  return <div className="sec-page">
    <PageTitle {...title} back={view === "school"} actions={view !== "reports" && view !== "schools" && view !== "alerts" &&
      <ReportButton data={data} kind={view === "learning" || view === "usage" ? view : "executive"}/>}/>
    {view === "overview" && <OverviewBanner data={data}/>}
    <FilterBar school={school}/>
    {view === "overview" && <Overview data={data}/>}
    {view === "schools" && <Schools data={data}/>}
    {view === "school" && <SchoolProfile data={data}/>}
    {view === "learning" && <Learning data={data}/>}
    {view === "usage" && <Usage data={data}/>}
    {view === "alerts" && <Alerts data={data}/>}
    {view === "reports" && <Reports data={data}/>}
  </div>;
}

function OverviewBanner({ data }: { data: Dashboard }) {
  const { reviewed } = useReviewedAlerts();
  const priority = new Set(data.alerts.filter(alert => alert.severity === "priority" && !reviewed.has(alert.id)).map(alert => alert.school.id)).size;
  return <section className="sec-hero" aria-label="Resumo do recorte">
    <div className="sec-hero-content">
      <span className="sec-hero-eyebrow"><span className="sec-hero-mark">✦</span> {data.scope}</span>
      <h2>{priority ? `${priority} ${priority === 1 ? "escola precisa" : "escolas precisam"} de atenção prioritária` : "Nenhuma escola com prioridade em aberto"}</h2>
      <p>{number(data.current.active)} alunos ativos em {data.rows.length} {data.rows.length === 1 ? "escola" : "escolas"} no período selecionado.</p>
      <Link className="sec-button sec-hero-button" href="/sec/alertas">Ver alertas <SecIcon name="arrow" size={16}/></Link>
    </div>
    <div className="sec-hero-art" aria-hidden="true">
      <span className="sec-hero-orbit outer"/><span className="sec-hero-orbit inner"/>
      <span className="sec-hero-dots"/><span className="sec-hero-star one">✧</span><span className="sec-hero-star two">✦</span>
      <div className="sec-hero-illustration"><div className="sec-hero-bars"><i/><i/><i/><i/><i/></div><span className="sec-hero-trend"><SecIcon name="trend" size={25}/></span></div>
    </div>
  </section>;
}

function OverviewKpis({ data, school = false }: { data: Dashboard; school?: boolean }) {
  const { reviewed } = useReviewedAlerts();
  const { current } = data;
  const open = data.alerts.filter(alert => !reviewed.has(alert.id));
  const priority = open.filter(alert => alert.severity === "priority").length;
  return <KpiGrid items={[
    { title: "Alunos ativos", value: number(current.active), note: `de ${number(current.students)} cadastrados`, icon: "users", tone: "violet" },
    { title: "Adesão à plataforma", value: percent(current.adoption), note: `Meta de adesão: ${goals.adoption}%`, icon: "pulse", tone: "blue", delta: data.adoptionTrend },
    { title: "Taxa de acertos", value: percent(current.accuracy), note: `${number(current.corrected)} respostas corrigidas`, icon: "target", tone: "mint", delta: data.accuracyTrend },
    school
      ? { title: "Atividades publicadas", value: number(current.assignments), note: `${number(current.activeTeachers)} docentes ativos`, icon: "activities", tone: "amber" }
      : { title: "Alertas abertos", value: number(open.length), note: `${priority} ${priority === 1 ? "ocorrência prioritária" : "ocorrências prioritárias"}`, icon: "bell", tone: "amber" },
  ]}/>;
}

function Overview({ data }: { data: Dashboard }) {
  const sorted = [...data.rows].sort((first, second) => second.adoption - first.adoption);
  return <>
    <OverviewKpis data={data}/>
    <div className="sec-dashboard-grid"><TrendChart data={data}/><AlertPreview alerts={data.alerts}/></div>
    <section className="sec-panel sec-table-panel">
      <PanelHead title="Panorama das escolas" subtitle="Unidades ordenadas por adesão à plataforma."
        actions={<Link href="/sec/escolas" className="sec-text-link">Todas as escolas <SecIcon name="arrow" size={16}/></Link>}/>
      <SchoolTable rows={sorted.slice(0, 5)}/>
    </section>
    <ContextNote data={data}/>
  </>;
}

const sortTypes = {
  name: "Nome da escola", adoption: "Maior adesão", accuracy: "Maior taxa de acertos", active: "Mais alunos ativos",
};
const clean = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

function Schools({ data }: { data: Dashboard }) {
  const { filters } = useFilters();
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<keyof typeof sortTypes>("name");
  const search = clean(query);
  const rows = data.rows.filter(row => clean(row.school.name).includes(search) && (area === "all" || row.school.area === area)
    && (status === "all" || row.status === status)).sort((first, second) => sort === "name"
    ? first.school.name.localeCompare(second.school.name, "pt-BR") : second[sort] - first[sort]);
  const filteredReport = rows.length === data.rows.length
    ? data : buildDashboard(filters, undefined, new Set(rows.map(row => row.school.id)));
  return <>
    <div className="sec-alert-summary">{(Object.keys(statuses) as SchoolStatus[]).map(item => <button type="button" key={item}
      aria-pressed={status === item} onClick={() => setStatus(status === item ? "all" : item)}>
      <Status status={item}/><strong>{data.rows.filter(row => row.status === item).length}</strong>
    </button>)}</div>
    <section className="sec-panel sec-table-panel">
      <PanelHead title="Indicadores por escola" subtitle={`${rows.length} de ${data.rows.length} ${data.rows.length === 1 ? "escola exibida" : "escolas exibidas"}`}
        actions={rows.length > 0 && <ReportButton data={{ ...filteredReport, rows }} label="Exportar lista"/>}/>
      <div className="sec-list-toolbar">
        <label className="sec-select sec-search"><SecIcon name="search" size={17}/><span className="sec-sr-only">Buscar escola</span>
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar escola"/></label>
        <label className="sec-select"><span className="sec-sr-only">Zona</span><select value={area} onChange={event => setArea(event.target.value)}>
          <option value="all">Todas as zonas</option><option value="Urbana">Zona urbana</option><option value="Rural">Zona rural</option>
        </select><SecIcon name="dropdown" size={15}/></label>
        <label className="sec-select"><span className="sec-sr-only">Ordenar por</span><select value={sort} onChange={event => setSort(event.target.value as keyof typeof sortTypes)}>
          {Object.entries(sortTypes).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
        </select><SecIcon name="dropdown" size={15}/></label>
        {status !== "all" && <button type="button" className="sec-text-link" onClick={() => setStatus("all")}>Limpar situação</button>}
      </div>
      <SchoolTable rows={rows}/>
    </section>
    <ContextNote data={data}/>
  </>;
}

function SkillPanel({ data }: { data: Dashboard }) {
  return <section className="sec-panel sec-bars-panel">
    <PanelHead title="Habilidades matemáticas" subtitle={`Taxa de acertos por habilidade · Meta: ${goals.accuracy}%`}/>
    <div className="sec-bars-list">{[...data.current.skills].sort((first, second) => first.accuracy - second.accuracy).map(skill => <div className="sec-bars-row" key={skill.name}>
      <div><strong>{skill.name}</strong><small>{skill.hint}</small></div>
      <div className="sec-bars-value"><span>{percent(skill.accuracy)}</span><small>{number(skill.correct)} de {number(skill.total)}</small></div>
      <Meter value={skill.accuracy} tone={skill.accuracy >= goals.accuracy ? "mint" : "violet"}/>
    </div>)}</div>
  </section>;
}

function GradeTable({ data }: { data: Dashboard }) {
  return <section className="sec-panel sec-table-panel">
    <PanelHead title="Indicadores por ano escolar" subtitle="Participação e acertos nas atividades corrigidas."/>
    <div className="sec-table-scroll" tabIndex={0} role="region" aria-label="Indicadores por ano escolar"><table className="sec-table">
      <thead><tr><th scope="col">Ano escolar</th><th scope="col">Alunos ativos</th><th scope="col">Adesão</th><th scope="col">Envios</th><th scope="col">Respostas corrigidas</th><th scope="col">Acertos</th></tr></thead>
      <tbody>{data.grades.map(item => <tr key={item.year}>
        <th scope="row">{gradeLabel(item.year)}</th><td>{number(item.active)} de {number(item.students)}</td><td>{percent(item.adoption)}</td>
        <td>{number(item.submitted)}</td><td>{number(item.corrected)}</td><td><strong>{percent(item.accuracy)}</strong></td>
      </tr>)}</tbody>
    </table></div>
  </section>;
}

function Learning({ data }: { data: Dashboard }) {
  const { current } = data;
  return <>
    <KpiGrid items={[
      { title: "Taxa de acertos", value: percent(current.accuracy), note: `Meta de aprendizagem: ${goals.accuracy}%`, icon: "target", tone: "mint", delta: data.accuracyTrend },
      { title: "Respostas corrigidas", value: number(current.corrected), note: `${number(current.correct)} respostas corretas`, icon: "check", tone: "violet" },
      { title: "Atividades enviadas", value: number(current.submitted), note: "Envios concluídos pelos alunos", icon: "activities", tone: "blue" },
      { title: "Habilidades na meta", value: `${current.skills.filter(skill => skill.accuracy >= goals.accuracy).length} de ${current.skills.length}`, note: `Pelo menos ${goals.accuracy}% de acertos`, icon: "book", tone: "amber" },
    ]}/>
    <div className="sec-dashboard-grid sec-balanced"><TrendChart data={data} metrics={["accuracy", "adoption"]}/><SkillPanel data={data}/></div>
    <GradeTable data={data}/><ContextNote data={data}/>
  </>;
}

function Distribution({ title, list, total, type }: { title: string; list: { name: string; count: number }[]; total: number; type: "device" | "resource" }) {
  const colors = ["violet", "blue", "mint", "amber"];
  const deviceIcons = ["mobile", "monitor", "classes"] as const;
  return <section className="sec-panel sec-bars-panel">
    <PanelHead title={title} subtitle="Distribuição das sessões no recorte"/>
    <div className="sec-distribution">{[...list].sort((a, b) => b.count - a.count).map((item, index) => {
      const share = total ? Math.round(item.count / total * 1000) / 10 : 0;
      return <div className="sec-distribution-row" key={item.name}>
        <span className={`sec-tile-icon ${colors[index]}`}><SecIcon name={type === "device" ? deviceIcons[list.indexOf(item)] : "games"} size={17}/></span>
        <div><strong>{item.name}</strong><Meter value={share} tone={colors[index]}/></div>
        <div className="sec-bars-value"><strong>{percent(share)}</strong><small>{number(item.count)}</small></div>
      </div>;
    })}</div>
  </section>;
}

function Usage({ data }: { data: Dashboard }) {
  const { current } = data;
  return <>
    <KpiGrid items={[
      { title: "Alunos ativos", value: number(current.active), note: `${percent(current.adoption)} dos cadastrados`, icon: "users", tone: "violet", delta: data.adoptionTrend },
      { title: "Sessões de acesso", value: number(current.sessions), note: "Sessões iniciadas na plataforma", icon: "pulse", tone: "blue", delta: data.sessionTrend, unit: "%" },
      { title: "Docentes ativos", value: number(current.activeTeachers), note: `de ${number(current.teachers)} cadastrados`, icon: "profile", tone: "mint" },
      { title: "Atividades publicadas", value: number(current.assignments), note: "Publicações de docentes no período", icon: "activities", tone: "amber" },
    ]}/>
    <div className="sec-dashboard-grid"><TrendChart data={data} metrics={["sessions", "adoption"]}/>
      <Distribution title="Acesso por dispositivo" list={current.devices} total={current.sessions} type="device"/>
    </div>
    <div className="sec-dashboard-grid sec-balanced">
      <Distribution title="Recursos mais usados" list={current.resources} total={current.sessions} type="resource"/>
      <section className="sec-panel sec-table-panel">
        <PanelHead title="Adesão por escola" subtitle="Alunos ativos no período em relação aos cadastrados."/>
        <div className="sec-usage-schools">{[...data.rows].sort((a, b) => b.adoption - a.adoption).map(row => <Link href={`/sec/escolas/${row.school.id}`} key={row.school.id}>
          <span>{row.school.name}</span><Meter value={row.adoption}/><strong>{percent(row.adoption)}</strong><SecIcon name="chevron" size={14}/>
        </Link>)}</div>
      </section>
    </div>
    <ContextNote data={data}/>
  </>;
}

function SchoolProfile({ data }: { data: Dashboard }) {
  const row = data.rows[0];
  return <>
    <section className="sec-school-banner">
      <span className="sec-tile-icon violet"><SecIcon name="school" size={23}/></span>
      <div><h2>Ficha da unidade</h2><p>{number(row.students)} alunos cadastrados · {row.classes} turmas · {row.teachers} docentes cadastrados</p></div>
      <Status status={row.status}/>
    </section>
    <OverviewKpis data={data} school/>
    <div className="sec-dashboard-grid"><TrendChart data={data} metrics={["adoption", "accuracy", "sessions"]}/><AlertPreview alerts={data.alerts} schoolId={row.school.id}/></div>
    <GradeTable data={data}/>
    <div className="sec-dashboard-grid sec-balanced"><SkillPanel data={data}/>
      <Distribution title="Recursos mais usados" list={row.resources} total={row.sessions} type="resource"/>
    </div>
    <ContextNote data={data}/>
  </>;
}

function ContextNote({ data }: { data: Dashboard }) {
  return <details className="sec-methodology">
    <summary><SecIcon name="info" size={17}/> Como os indicadores e alertas são calculados</summary>
    <ul>
      <li>As variações comparam com {rangeLabel(data.period, true)}, um período de mesma duração.</li>
      <li>Adesão considera alunos com ao menos uma sessão no recorte. A taxa de acertos considera as respostas corrigidas.</li>
      <li>Um alerta é aberto quando a adesão fica abaixo de {goals.adoption}%, os acertos abaixo de {goals.accuracy}% ou a adesão cai pelo menos 5 pontos percentuais.</li>
      <li>Adesão abaixo de 60%, acertos abaixo de 65% ou queda de adesão de 8 pontos percentuais ou mais recebem prioridade.</li>
    </ul>
  </details>;
}
