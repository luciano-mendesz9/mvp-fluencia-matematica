"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import {
  coordinationPeriods, numeric, percentage, reportDate, reportLabels,
  type CoordinationAlert, type CoordinationAnalytics as AnalyticsData, type CoordinationClass, type CoordinationReportKind,
} from "@/lib/coordination-analytics";

type View = "dashboard" | "reports" | "alerts";
const paths: Record<View, string> = { dashboard: "/coordenacao", reports: "/coordenacao/relatorios", alerts: "/coordenacao/alertas" };
const titles = {
  dashboard: { title: "Painel da escola", subtitle: "Acompanhe o uso da plataforma, a aprendizagem e os pontos de atenção da sua unidade." },
  reports: { title: "Relatórios da escola", subtitle: "Consulte indicadores por turma e baixe o recorte para reuniões pedagógicas." },
  alerts: { title: "Central de alertas", subtitle: "Identifique dificuldades de acesso e turmas que precisam de apoio da coordenação." },
};

function paramsFor(data: AnalyticsData) {
  const query = new URLSearchParams({ year: String(data.filters.year), period: String(data.filters.period) });
  if (data.filters.classId) query.set("classId", data.filters.classId);
  return query;
}

function scopedUrl(view: View, data: AnalyticsData, kind?: CoordinationReportKind) {
  const query = paramsFor(data);
  if (kind) query.set("kind", kind);
  return `${paths[view]}?${query}`;
}

export function CoordinationAnalytics({ view }: { view: View }) {
  const router = useRouter();
  const params = useSearchParams();
  const request = new URLSearchParams();
  for (const key of ["year", "classId", "period"]) {
    const value = params.get(key);
    if (value !== null) request.set(key, value);
  }
  const query = request.toString();
  const [result, setResult] = useState<{ query: string; data?: AnalyticsData; error?: string }>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchData() {
      try {
        const response = await fetch(`/api/coordination/analytics?${query}`, { cache: "no-store", signal: controller.signal });
        if (response.status === 401) {
          const destination = query ? `${paths[view]}?${query}` : paths[view];
          router.replace(`/renovar?returnTo=${encodeURIComponent(destination)}`);
          return;
        }
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Não foi possível carregar os indicadores.");
        if (!controller.signal.aborted) setResult({ query, data: payload });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ query, error: error instanceof Error && error.message !== "Failed to fetch" ? error.message : "Não foi possível carregar os indicadores." });
      }
    }
    void fetchData();
    return () => controller.abort();
  }, [query, attempt, router, view]);

  const data = result?.query === query ? result.data : undefined;
  const filterData = result?.data;
  const error = result?.query === query ? result.error : undefined;
  const requestedKind = params.get("kind");
  const kind = requestedKind && Object.hasOwn(reportLabels, requestedKind) ? requestedKind as CoordinationReportKind : "turmas";

  function filter(field: "period" | "year" | "classId", value: string) {
    if (!filterData) return;
    const next = paramsFor(filterData);
    if (view === "reports") next.set("kind", kind);
    if (value) next.set(field, value);
    else next.delete(field);
    if (field === "year") next.delete("classId");
    router.replace(`${paths[view]}?${next}`, { scroll: false });
  }

  const title = titles[view];
  return <div className="coord-page coord-analytics">
    <div className="coord-page-intro">
      <div><span className="coord-eyebrow">COORDENAÇÃO PEDAGÓGICA</span><h1>{title.title}</h1><p>{title.subtitle}</p></div>
      {data && view === "dashboard" && <div className="coord-intro-actions"><Link className="coord-button primary" href={scopedUrl("reports", data)}><Icon name="activities" size={16}/> Abrir relatórios</Link></div>}
    </div>
    {view === "dashboard" && data && <div className="coord-analytics-hero">
      <div><span><Icon name="school" size={16}/> {data.historical ? "RECORTE HISTÓRICO" : "GESTÃO ESCOLAR"}</span>
        <h2>{data.school}</h2>
        <p>{data.filters.classId ? `${data.rows[0]?.name} · ${data.rows[0]?.shift}` : `${data.rows.length} ${data.rows.length === 1 ? "turma" : "turmas"} no ano letivo`} · {data.filters.year}</p>
      </div>
      {data.historical
        ? <Link href={`${paths.alerts}?year=${data.years[0]}&period=${data.filters.period}`} className="coord-hero-alert"><span>Ver alertas do ano atual <Icon name="arrow" size={15}/></span></Link>
        : <Link href={scopedUrl("alerts", data)} className="coord-hero-alert"><strong>{numeric.format(data.alerts.length)}</strong>
          <span>{data.alerts.length === 1 ? "Alerta no recorte" : "Alertas no recorte"} <Icon name="arrow" size={15}/></span></Link>}
    </div>}
    {filterData && <section className="coord-panel coord-analytics-filters" aria-label="Filtros dos indicadores">
      <label>Ano letivo<select disabled={!data} value={filterData.filters.year} onChange={e => filter("year", e.target.value)}>
        {filterData.years.map(year => <option key={year} value={year}>{year}</option>)}
      </select></label>
      <label>Turma<select disabled={!data} value={filterData.filters.classId ?? ""} onChange={e => filter("classId", e.target.value)}>
        <option value="">Todas as turmas</option>{filterData.classes.map(item => <option key={item.id} value={item.id}>{item.name} · {item.shift}</option>)}
      </select></label>
      <label>Período<select disabled={!data} value={filterData.filters.period} onChange={e => filter("period", e.target.value)}>
        {coordinationPeriods.map(period => <option key={period} value={period}>Últimos {period} dias</option>)}
      </select></label>
      {data && <div className="coord-filter-date"><Icon name="calendar" size={16}/> {reportDate(data.start)} a {reportDate(data.end)}</div>}
    </section>}
    {!data && <div className="coord-panel coord-analytics-empty" role={error ? "alert" : "status"}>
      <p>{error ?? "Carregando indicadores da escola…"}</p>
      {error && <div><button type="button" className="coord-button secondary" onClick={() => { setResult(undefined); setAttempt(value => value + 1); }}>Tentar novamente</button>
        {query && <Link className="coord-button secondary" href={paths[view]}>Limpar filtros</Link>}</div>}
    </div>}
    {data && view === "dashboard" && <Dashboard data={data}/>}
    {data && view === "reports" && <Reports data={data} kind={kind}/>}
    {data && view === "alerts" && <Alerts data={data}/>}
  </div>;
}

function PanelTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="coord-panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="coord-analytics-empty">{children}</p>;
}

function Dashboard({ data }: { data: AnalyticsData }) {
  const sum = (key: "students" | "logins" | "participants" | "submissions" | "correct" | "graded") => data.rows.reduce((acc, row) => acc + row[key], 0);
  const teachersLoggedIn = data.teachers.filter(teacher => teacher.logins > 0).length;
  return <>
    <section className="coord-analytics-kpis" aria-label="Principais indicadores">
      <Kpi title="Alunos com login" value={numeric.format(sum("logins"))} hint={`${percentage(sum("logins"), sum("students"))} do cadastro ativo`} icon="users" tone="blue"/>
      <Kpi title="Alunos com envio" value={numeric.format(sum("participants"))} hint={`Envios recebidos · ${numeric.format(sum("submissions"))}`} icon="activities" tone="violet"/>
      <Kpi title="Taxa de acertos" value={percentage(sum("correct"), sum("graded"))} hint={`Respostas corrigidas · ${numeric.format(sum("graded"))}`} icon="chart" tone="green"/>
      <Kpi title="Docentes com login" value={numeric.format(teachersLoggedIn)} hint={`Docentes ativos no recorte · ${numeric.format(data.teachers.length)}`} icon="profile" tone="amber"/>
    </section>
    <div className="coord-analytics-columns">
      <Timeline data={data}/>
      <section className="coord-panel coord-analytics-panel">
        <PanelTitle title="Onde atuar agora" subtitle="Alertas de acesso, atividade docente e cobertura das turmas."/>
        {data.alerts.length ? <div className="coord-alert-mini-list">{data.alerts.slice(0, 3).map(alert => <div key={alert.id} className="coord-alert-mini">
          <Priority severity={alert.severity}/><div><strong>{alert.title}</strong><small>{alert.subject}</small></div>
        </div>)}</div> : <Empty>{data.historical ? "Os alertas operacionais consideram o ano letivo atual." : "Nenhum alerta no recorte."}</Empty>}
        <Link className="coord-text-link" href={scopedUrl("alerts", data)}>Ver central de alertas <Icon name="arrow" size={15}/></Link>
      </section>
    </div>
    <section className="coord-panel coord-analytics-panel">
      <PanelTitle title="Panorama por turma" subtitle="Acesse a gestão da turma ou abra seu relatório."
        action={<Link className="coord-text-link" href={scopedUrl("reports", data)}>Ver relatório <Icon name="arrow" size={15}/></Link>}/>
      <ClassTable data={data}/>
      {data.unassigned !== null && <p className="coord-analytics-note">Alunos ativos sem vínculo com turma ativa do ano · {numeric.format(data.unassigned)}. <Link href="/coordenacao/usuarios">Gerenciar usuários</Link></p>}
    </section>
    <Methodology/>
  </>;
}

function Kpi({ title, value, hint, icon, tone }: { title: string; value: string; hint: string; icon: "users" | "activities" | "chart" | "profile"; tone: string }) {
  return <article className="coord-analytics-kpi"><span className={`coord-analytics-icon ${tone}`}><Icon name={icon} size={20}/></span>
    <span>{title}</span><strong>{value}</strong><small>{hint}</small>
  </article>;
}

function Timeline({ data }: { data: AnalyticsData }) {
  const [metric, setMetric] = useState<"submissions" | "accuracy">("submissions");
  const [position, setPosition] = useState<number | null>(null);
  const max = metric === "submissions" ? Math.max(1, ...data.timeline.map(row => row.submissions)) : 100;
  const selected = data.timeline[Math.min(position ?? data.timeline.length - 1, data.timeline.length - 1)];
  const describe = (row: AnalyticsData["timeline"][number]) => metric === "submissions" ? numeric.format(row.submissions) : percentage(row.correct, row.graded);
  return <section className="coord-panel coord-analytics-panel">
    <PanelTitle title="Evolução no período" subtitle="Selecione uma faixa no gráfico para consultar o valor."
      action={<div className="coord-analytics-segments" aria-label="Indicador do gráfico">
        <button type="button" aria-pressed={metric === "submissions"} onClick={() => setMetric("submissions")}>Envios</button>
        <button type="button" aria-pressed={metric === "accuracy"} onClick={() => setMetric("accuracy")}>Acertos</button>
      </div>}/>
    <div className="coord-chart-value" aria-live="polite"><strong>{describe(selected)}</strong>
      <span>{metric === "submissions" ? "Envios" : "Acertos"} · {reportDate(selected.start, true)} a {reportDate(selected.end, true)}</span>
    </div>
    <div className="coord-chart-bars">
      {data.timeline.map((row, index) => {
        const height = metric === "submissions" ? row.submissions / max * 100 : row.graded ? row.correct / row.graded * 100 : 0;
        return <button type="button" key={row.start} aria-label={`${reportDate(row.start, true)} a ${reportDate(row.end, true)}: ${describe(row)}`}
          aria-pressed={row.start === selected.start} onFocus={() => setPosition(index)} onClick={() => setPosition(index)}>
          <span className="coord-chart-bar-slot"><i style={{ height: `${Math.max(2, height)}%` }}/></span>
          <span className="coord-chart-day">{reportDate(row.start, true)}</span>
        </button>;
      })}
    </div>
  </section>;
}

function Table({ label, headers, rows }: { label: string; headers: string[]; rows: { key: string; values: ReactNode[] }[] }) {
  if (!rows.length) return <Empty>Nenhum registro no recorte selecionado.</Empty>;
  return <div className="coord-analytics-scroll" role="region" aria-label={label} tabIndex={0}>
    <table className="coord-analytics-table"><thead><tr>{headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row.key}>{row.values.map((value, index) => index === 0
        ? <th key={index} scope="row">{value}</th> : <td key={index}>{value}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

function ClassTable({ data }: { data: AnalyticsData }) {
  const reportLink = (row: CoordinationClass) => scopedUrl("reports", { ...data, filters: { ...data.filters, classId: row.id } });
  return <Table label="Indicadores por turma" headers={["Turma", "Alunos ativos", "Com login", "Com envio", "Participação", "Acertos", "Relatório"]}
    rows={data.rows.map(row => ({ key: row.id, values: [
      <Link className="coord-table-link" href={`/coordenacao/turmas/${row.id}`} key="class"><strong>{row.name}</strong><small>{row.gradeYear}º ano · {row.shift}{row.active ? "" : " · Inativa"}</small></Link>,
      numeric.format(row.students), numeric.format(row.logins), numeric.format(row.participants),
      percentage(row.participants, row.students), percentage(row.correct, row.graded),
      <Link className="coord-text-link" href={reportLink(row)} aria-label={`Relatório de ${row.name} · ${row.shift}`} key="report">Ver <Icon name="arrow" size={15}/></Link>,
    ] }))}/>;
}

function Priority({ severity }: { severity: CoordinationAlert["severity"] }) {
  return <span className={`coord-priority ${severity === "Alta" ? "high" : "watch"}`}><i/>{severity}</span>;
}

function Alerts({ data }: { data: AnalyticsData }) {
  const [severity, setSeverity] = useState("all");
  const [group, setGroup] = useState("all");
  const alerts = data.alerts.filter(item => (severity === "all" || item.severity === severity) && (group === "all" || item.kind === group));
  return <>
    <div className="coord-alert-kpis">
      <Kpi title="Prioridade alta" value={numeric.format(data.alerts.filter(item => item.severity === "Alta").length)} hint="Acesso, atividade ou cobertura" icon="activities" tone="amber"/>
      <Kpi title="Alertas de docentes" value={numeric.format(data.alerts.filter(item => item.kind === "Docentes").length)} hint="Login e ação pedagógica" icon="profile" tone="violet"/>
      <Kpi title="Alertas de turmas" value={numeric.format(data.alerts.filter(item => item.kind === "Turmas").length)} hint="Turmas sem docente ativo" icon="users" tone="blue"/>
    </div>
    <section className="coord-panel coord-analytics-panel">
      <PanelTitle title="Ocorrências" subtitle={`${alerts.length} de ${data.alerts.length} ocorrências exibidas`}
        action={<Link className="coord-text-link" href={scopedUrl("reports", data, "alertas")}>Relatório de alertas <Icon name="arrow" size={15}/></Link>}/>
      <div className="coord-alert-filters coord-analytics-filters">
        <label>Prioridade<select value={severity} onChange={e => setSeverity(e.target.value)}><option value="all">Todas</option><option>Alta</option><option>Atenção</option></select></label>
        <label>Grupo<select value={group} onChange={e => setGroup(e.target.value)}><option value="all">Todos</option><option>Docentes</option><option>Turmas</option></select></label>
      </div>
      {alerts.length ? <div className="coord-alert-list">{alerts.map(alert => <article className="coord-alert-card" key={alert.id}>
        <div><Priority severity={alert.severity}/> <span>{alert.kind} · {alert.subject}</span></div>
        <h3>{alert.title}</h3><p>{alert.detail}</p><p><strong>Encaminhamento sugerido</strong> {alert.action}</p>
        <Link className="coord-text-link" href={alert.href}>{alert.kind === "Docentes" ? "Abrir usuários da escola" : "Abrir turma"} <Icon name="arrow" size={15}/></Link>
      </article>)}</div> : <Empty>{data.historical ? "Selecione o ano atual para acompanhar alertas operacionais." : "Nenhum alerta corresponde aos filtros."}</Empty>}
    </section>
    <Methodology/>
  </>;
}

function Reports({ data, kind }: { data: AnalyticsData; kind: CoordinationReportKind }) {
  const download = (format: "pdf" | "csv") => `/api/coordination/analytics/export?${paramsFor(data)}&kind=${kind}&format=${format}`;
  const notes: Record<CoordinationReportKind, string> = {
    turmas: "Matrículas ativas, acessos, envios e acertos por turma.",
    aprendizagem: "Respostas corrigidas e acertos por assunto.",
    docentes: "Logins, atividades disponibilizadas e correções manuais.",
    alertas: "Ocorrências atuais e encaminhamentos sugeridos.",
  };
  return <>
    <nav className="coord-report-options" aria-label="Tipos de relatório">{(Object.keys(reportLabels) as CoordinationReportKind[]).map(item =>
      <Link href={scopedUrl("reports", data, item)} className="coord-report-option" aria-current={kind === item ? "page" : undefined} key={item} scroll={false}>
        <span className="coord-analytics-icon violet"><Icon name={item === "turmas" ? "classes" : item === "aprendizagem" ? "chart" : item === "docentes" ? "profile" : "activities"} size={20}/></span>
        <strong>{reportLabels[item]}</strong><small>{notes[item]}</small>
      </Link>)}</nav>
    <section className="coord-panel coord-analytics-panel">
      <PanelTitle title={reportLabels[kind]} subtitle={`${data.school} · ${reportDate(data.start)} a ${reportDate(data.end)}`}
        action={<div className="coord-report-downloads"><a className="coord-button secondary" href={download("csv")}>Baixar CSV</a><a className="coord-button primary" href={download("pdf")}>Baixar PDF</a></div>}/>
      {kind === "turmas" && <ClassTable data={data}/>}
      {kind === "aprendizagem" && <Table label="Acertos por assunto" headers={["Assunto", "Respostas corrigidas", "Acertos", "Taxa de acertos"]} rows={data.skills.map(item => ({
        key: item.topic, values: [item.topic, numeric.format(item.graded), numeric.format(item.correct), percentage(item.correct, item.graded)],
      }))}/>}
      {kind === "docentes" && <Table label="Atividade docente" headers={["Docente", "Turmas", "Último login", "Última ação pedagógica", "Logins", "Atividades", "Correções"]} rows={data.teachers.map(item => ({
        key: item.id, values: [item.name, item.classes.join(", ") || "Sem turma no recorte", item.lastLogin ? reportDate(item.lastLogin) : "Sem registro",
          item.lastTeachingAction ? reportDate(item.lastTeachingAction) : "Sem registro", item.logins, item.activities, item.reviews],
      }))}/>}
      {kind === "alertas" && <Table label="Alertas da escola" headers={["Referência", "Prioridade", "Alerta", "Evidência", "Encaminhamento"]} rows={data.alerts.map(item => ({
        key: item.id, values: [item.subject, <Priority key="severity" severity={item.severity}/>, item.title, item.detail, item.action],
      }))}/>}
    </section>
    <Methodology/>
  </>;
}

function Methodology() {
  return <details className="coord-methodology"><summary>Como os indicadores e alertas são calculados</summary><ul>
    <li>Login é uma autenticação registrada. Os alunos são contados uma vez por indicador e a participação usa o cadastro ativo atual da turma como base.</li>
    <li>Envios e acertos pertencem à turma da atividade. A taxa de acertos usa respostas corrigidas pelos critérios já usados no painel do professor.</li>
    <li>Ação pedagógica indica atividade disponibilizada ou resposta corrigida manualmente. O último login vale para a conta inteira e as ações são avaliadas no recorte de turma e ano.</li>
    <li>Os alertas operacionais usam o ano letivo atual. Após 14 dias sem login ou sem ação pedagógica, o docente entra em atenção. A partir de 30 dias, a prioridade é alta. Turmas ativas sem professor recebem prioridade alta.</li>
  </ul></details>;
}
