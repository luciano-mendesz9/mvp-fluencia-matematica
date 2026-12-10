"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { operations, rouletteReportApi } from "@/lib/math-roulette";
import { accuracy, averageTime, reportPeriods, type Counts, type ReportPeriod, type RouletteReport } from "@/lib/math-roulette-report";

const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const share = (row: Counts) => {
  const value = accuracy(row);
  return value === null ? "—" : `${number.format(value * 100)}%`;
};
const time = (row: Counts) => {
  const average = averageTime(row);
  return average === null ? "—" : `${number.format(average / 1000)} s`;
};

export function RouletteDiagnostic() {
  const [classId, setClassId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [period, setPeriod] = useState<ReportPeriod>(30);
  const [tab, setTab] = useState<"multiplication" | "division">("multiplication");
  const [retry, setRetry] = useState(0);
  const [response, setResponse] = useState<{ key: string; data?: RouletteReport; error?: string }>();
  const params = new URLSearchParams({ period: String(period) });
  if (classId) params.set("classId", classId);
  if (studentId) params.set("studentId", studentId);
  const key = params.toString();
  const data = response?.key === key ? response.data : undefined;
  const error = response?.key === key ? response.error : undefined;

  useEffect(() => {
    const abort = new AbortController();
    void fetch(`${rouletteReportApi}?${key}`, { cache: "no-store", signal: abort.signal }).then(async reply => {
      const payload = await reply.json();
      if (!reply.ok) throw new Error(payload.error ?? "Não foi possível carregar o diagnóstico.");
      if (!abort.signal.aborted) setResponse({ key, data: payload });
    }).catch(issue => {
      if (!abort.signal.aborted) setResponse({ key, error: issue instanceof Error ? issue.message : "Não foi possível carregar o diagnóstico." });
    });
    return () => abort.abort();
  }, [key, retry]);

  return <div className="roulette-diagnostic">
    <header className="roulette-report-hero">
      <div><span>✦ &nbsp; DIAGNÓSTICO DE FLUÊNCIA</span><h1>Roleta Matemática</h1><p>Acompanhe acertos, erros e tempo de resposta nas partidas livres.</p></div>
      {data?.classId && <a href={`${rouletteReportApi}?${key}&format=csv`}><Icon name="activities" size={18}/> Baixar CSV</a>}
    </header>
    <div className="roulette-report-filters">
      <label>Turma<select value={classId || response?.data?.classId || ""} disabled={!response?.data?.classes.length}
        onChange={event => { setClassId(event.target.value); setStudentId(""); }}>
        {response?.data?.classes.length ? response.data.classes.map(item =>
          <option key={item.id} value={item.id}>{item.name} · {item.academicYear} · {item.shift === "MORNING" ? "Manhã" : "Tarde"}</option>)
          : <option value="">Nenhuma turma disponível</option>}
      </select></label>
      <label>Aluno<select value={studentId} disabled={!data?.students.length} onChange={event => setStudentId(event.target.value)}>
        <option value="">Visão da turma</option>{data?.students.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <label>Período<select value={period} onChange={event => setPeriod(Number(event.target.value) as ReportPeriod)}>
        {reportPeriods.map(item => <option key={item} value={item}>Últimos {item} dias</option>)}
      </select></label>
    </div>
    {error && <div className="roulette-report-panel" role="alert">{error} <button type="button" onClick={() => { setResponse(undefined); setRetry(value => value + 1); }}>Tentar novamente</button></div>}
    {!data && !error && <div className="roulette-report-panel" role="status">Carregando dados das partidas…</div>}
    {data && <>
      <section className="roulette-report-kpis" aria-label="Resumo das partidas">
        <Stat label="Partidas concluídas" value={number.format(data.matches)} detail="Dez rodadas por partida"/>
        <Stat label="Taxa de acertos" value={share(data.totals)} detail={`${data.totals.correct} ${data.totals.correct === 1 ? "acerto" : "acertos"} · ${data.totals.incorrect} ${data.totals.incorrect === 1 ? "erro" : "erros"}`}/>
        <Stat label="Tempo médio" value={time(data.totals)} detail="Tempo das respostas enviadas"/>
        <Stat label="Tempo esgotado" value={number.format(data.totals.timeout)} detail="Rodadas sem resposta a tempo"/>
      </section>
      {!data.matches && <p className="roulette-report-panel">Ainda não há partidas concluídas neste recorte.</p>}
      <section className="roulette-report-panel">
        <h2>Resultados por operação</h2>
        <MetricTable label="Resultados por operação" rows={data.operations.map(item => ({ label: `${operations[item.operation].symbol} ${operations[item.operation].name}`, counts: item }))}/>
      </section>
      <section className="roulette-report-panel">
        <div className="roulette-report-heading"><div><h2>Evidências por tabuada</h2><p>Selecione um aluno para ver onde ele acerta, erra ou precisa de mais tempo.</p></div>
          <div className="roulette-report-segments" aria-label="Operação da tabuada">
            <button type="button" aria-pressed={tab === "multiplication"} onClick={() => setTab("multiplication")}>Multiplicação</button>
            <button type="button" aria-pressed={tab === "division"} onClick={() => setTab("division")}>Divisão</button>
          </div>
        </div>
        <MetricTable label={tab === "multiplication" ? "Tabuadas de multiplicação" : "Tabuadas de divisão"}
          rows={data.tables.map(item => ({ label: `Tabuada do ${item.number}`, counts: item[tab] }))} evidence/>
        <p className="roulette-report-note">{tab === "multiplication" ? "Uma questão conta nas tabuadas dos dois fatores. Fatores iguais contam uma única vez." : "Cada questão de divisão conta na tabuada do divisor."} As taxas e os tempos médios consideram apenas respostas enviadas. Rodadas sem resposta aparecem à parte.</p>
      </section>
    </>}
  </div>;
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <article><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}

function MetricTable({ label, rows, evidence = false }: { label: string; rows: { label: string; counts: Counts }[]; evidence?: boolean }) {
  return <div className="roulette-report-scroll" role="region" aria-label={label} tabIndex={0}>
    <table>
      <thead><tr><th scope="col">{evidence ? "Tabuada" : "Operação"}</th><th scope="col">Acertos</th><th scope="col">Erros</th>
        <th scope="col">Sem resposta</th><th scope="col">Taxa de acertos</th><th scope="col">Tempo médio</th>{evidence && <th scope="col">Amostra</th>}</tr></thead>
      <tbody>{rows.map(({ label, counts }) => {
        const answered = counts.correct + counts.incorrect;
        return <tr key={label}><th scope="row">{label}</th><td>{counts.correct}</td><td>{counts.incorrect}</td><td>{counts.timeout}</td>
          <td><strong>{share(counts)}</strong></td><td>{time(counts)}</td>{evidence && <td><span className="roulette-report-sample">{answered === 0 ? "Sem respostas" : answered < 5 ? "Amostra pequena" : `${answered} respostas`}</span></td>}</tr>;
      })}</tbody>
    </table>
  </div>;
}
