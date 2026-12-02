"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { TeacherPagination } from "@/components/teacher-questions";
import { activityState, useTeacher } from "@/lib/teacher-demo";
import { gameTitle } from "@/lib/game-catalog";

const pageSize = 8;
export default function ActivitiesPage() {
  const { data, identity, ready } = useTeacher();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [classId, setClassId] = useState("all");
  const [page, setPage] = useState(1);
  const mine = data.activities.filter(item => item.teacherId === identity.id);
  const filtered = mine.filter(item => (status === "all" || (status === "Arquivada" ? !!item.archivedAt : !item.archivedAt && activityState(item) === status)) && (classId === "all" || item.classId === classId) && (!query.trim() || `${item.title} ${item.topic} ${item.description}`.toLocaleLowerCase("pt-BR").includes(query.trim().toLocaleLowerCase("pt-BR")))).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  return <div className="teacher-page"><div className="teacher-page-head"><div><span className="teacher-eyebrow">PLANEJAMENTO E ACOMPANHAMENTO</span><h1>Minhas atividades</h1><p>Consulte todas as atividades que você criou, independentemente da turma.</p></div><div className="teacher-head-actions"><Link href="/professor/atividades/novo-quizz" className="teacher-button teacher-button-secondary"><Icon name="plus" size={17}/> Contra o Tempo</Link><Link href="/professor/atividades/novo-tabuada-flash" className="teacher-button teacher-button-primary"><Icon name="plus" size={17}/> Tabuada Flash</Link></div></div>
    <div className="teacher-stat-grid"><div><span>Atividades criadas</span><strong>{mine.length}</strong></div><div><span>Abertas agora</span><strong>{mine.filter(item => activityState(item) === "Aberta").length}</strong></div><div><span>Turmas</span><strong>{data.classes.length}</strong></div></div>
    <section className="teacher-panel"><div className="teacher-section-head"><div><span className="teacher-eyebrow">HISTÓRICO COMPLETO</span><h2>Atividades</h2></div><span className="teacher-muted">Da mais recente à mais antiga</span></div><div className="teacher-filter-row"><label className="teacher-search"><Icon name="search" size={17}/><input value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} placeholder="Buscar título, assunto ou descrição" aria-label="Buscar atividades"/></label><select value={status} onChange={event => { setStatus(event.target.value); setPage(1); }} aria-label="Filtrar situação"><option value="all">Todas as situações</option><option value="Rascunho">Rascunho</option><option value="Agendada">Agendada</option><option value="Aberta">Aberta</option><option value="Fechada">Fechada</option><option value="Arquivada">Arquivada</option></select><select value={classId} onChange={event => { setClassId(event.target.value); setPage(1); }} aria-label="Filtrar turma"><option value="all">Todas as turmas</option>{data.classes.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></div>
      <div className="teacher-table-wrap"><table className="teacher-table"><thead><tr><th>Atividade</th><th>Turma</th><th>Questões</th><th>Criação</th><th>Situação</th><th><span className="sr-only">Acessar</span></th></tr></thead><tbody>{shown.map(item => <tr key={item.id}><td><Link className="teacher-table-title" href={`/professor/atividades/${item.id}`}>{item.title}<small>{item.topic || "Sem tema"} · {gameTitle(item.game)}</small></Link></td><td>{data.classes.find(group => group.id === item.classId)?.name ?? item.className ?? "Turma não encontrada"}</td><td>{item.questions.length}</td><td>{new Date(item.createdAt).toLocaleDateString("pt-BR")}</td><td><span className={`teacher-status status-${item.archivedAt ? "fechada" : activityState(item).toLowerCase()}`}>{item.archivedAt ? "Arquivada" : activityState(item)}</span></td><td><Link className="teacher-icon-link" href={`/professor/atividades/${item.id}`} aria-label={`Abrir ${item.title}`}><Icon name="arrow" size={17}/></Link></td></tr>)}</tbody></table>{!ready ? <p className="teacher-empty">Carregando atividades...</p> : shown.length === 0 && <p className="teacher-empty">Nenhuma atividade encontrada. Crie sua primeira atividade ou ajuste os filtros.</p>}</div><TeacherPagination page={safePage} pageSize={pageSize} total={filtered.length} onPage={setPage}/>
    </section></div>;
}
