"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { ClassFormDialog, DeleteClassDialog, Pagination, StatusBadge } from "@/components/coordination-ui";
import { useCoordinationData, type DemoClass } from "@/lib/coordination-demo";

const pageSize = 6;

export default function ClassesPage() {
  const data = useCoordinationData();
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<DemoClass | "new" | null>(null);
  const [deleting, setDeleting] = useState<DemoClass | null>(null);
  const normalized = query.trim().toLocaleLowerCase("pt-BR");
  const filtered = data.classes.filter((item) => {
    if (grade !== "all" && item.gradeYear !== Number(grade)) return false;
    if (status !== "all" && item.status !== status) return false;
    const teachers = item.teacherIds.map((id) => data.users.find((user) => user.id === id)).filter(Boolean).map((user) => `${user?.firstName} ${user?.lastName}`).join(" ");
    return !normalized || `${item.name} ${item.academicYear} ${item.shift} ${teachers}`.toLocaleLowerCase("pt-BR").includes(normalized);
  }).sort((a, b) => a.gradeYear - b.gradeYear || a.name.localeCompare(b.name, "pt-BR"));
  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return <div className="coord-page"><div className="coord-page-intro"><div><span className="coord-eyebrow">ESTRUTURA ACADÊMICA</span><h1>Turmas</h1><p>Organize os anos escolares, vincule professores e acompanhe os alunos de cada turma.</p></div><button className="coord-button primary" type="button" onClick={() => setEditing("new")}><Icon name="plus" size={17}/> Nova turma</button></div>
    <section className="coord-summary-strip"><div><span className="coord-summary-icon blue"><Icon name="classes" size={20}/></span><span><strong>{data.classes.length}</strong><small>turmas cadastradas</small></span></div><div><span className="coord-summary-icon teal"><Icon name="check" size={20}/></span><span><strong>{data.classes.filter((item) => item.status === "ativo").length}</strong><small>turmas ativas</small></span></div><div><span className="coord-summary-icon amber"><Icon name="users" size={20}/></span><span><strong>{data.classes.filter((item) => item.teacherIds.length === 0).length}</strong><small>sem professor</small></span></div></section>
    <section className="coord-directory"><div className="coord-directory-head"><div><span className="coord-eyebrow">ANO LETIVO 2026</span><h2>Turmas da escola</h2></div><p>Selecione uma turma para gerenciar seus alunos.</p></div><div className="coord-filters"><label className="coord-search"><Icon name="search" size={18}/><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Buscar turma ou professor" aria-label="Buscar turmas" /></label><label className="coord-select-wrap"><Icon name="filter" size={16}/><select value={grade} onChange={(event) => { setGrade(event.target.value); setPage(1); }} aria-label="Filtrar por ano escolar"><option value="all">Todos os anos</option>{[1, 2, 3, 4, 5].map((year) => <option key={year} value={year}>{year}º ano</option>)}</select></label><label className="coord-select-wrap"><Icon name="filter" size={16}/><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Filtrar por situação"><option value="all">Todas as situações</option><option value="ativo">Ativas</option><option value="inativo">Inativas</option></select></label></div>
      <div className="coord-table-scroll"><table className="coord-table coord-classes-table"><thead><tr><th>Turma</th><th>Ano e turno</th><th>Professores</th><th>Alunos</th><th>Situação</th><th><span className="sr-only">Ações</span></th></tr></thead><tbody>{shown.map((item) => { const teachers = item.teacherIds.map((id) => data.users.find((user) => user.id === id)).filter(Boolean); const studentCount = data.users.filter((user) => user.role === "STUDENT" && user.classId === item.id).length; return <tr key={item.id}><td><Link className="coord-class-name" href={`/coordenacao/turmas/${item.id}`}><span className="coord-class-icon"><Icon name="classes" size={20}/></span><span><strong>{item.name}</strong><small>Ano letivo {item.academicYear}</small></span></Link></td><td>{item.gradeYear}º ano · {item.shift}</td><td>{teachers.length ? teachers.map((user) => `${user?.firstName} ${user?.lastName}`).join(", ") : <span className="coord-muted">Não associado</span>}</td><td><strong>{studentCount}</strong> alunos</td><td><StatusBadge status={item.status}/></td><td><div className="coord-row-actions"><Link href={`/coordenacao/turmas/${item.id}`} aria-label={`Acessar ${item.name}`} title="Abrir turma"><Icon name="arrow" size={17}/></Link><button type="button" aria-label={`Editar ${item.name}`} title="Editar" onClick={() => setEditing(item)}><Icon name="edit" size={17}/></button><button type="button" className="delete" aria-label={`Excluir ${item.name}`} title="Excluir" onClick={() => setDeleting(item)}><Icon name="trash" size={17}/></button></div></td></tr>; })}</tbody></table>{shown.length === 0 && <div className="coord-empty"><Icon name="search" size={24}/><strong>Nenhuma turma encontrada</strong><p>Experimente mudar os filtros ou a busca.</p></div>}</div><Pagination page={safePage} pageSize={pageSize} total={filtered.length} onPageChange={setPage}/></section>
    {editing && <ClassFormDialog item={editing === "new" ? undefined : editing} data={data} onClose={() => setEditing(null)}/>}
    {deleting && <DeleteClassDialog item={deleting} data={data} onClose={() => setDeleting(null)}/>}
  </div>;
}
