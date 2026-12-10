"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { ClassFormDialog, DeleteClassDialog, DeleteUserDialog, Pagination, ResetPasswordDialog, StatusBadge, UserFormDialog } from "@/components/coordination-ui";
import { useCoordinationData, type DemoUser } from "@/lib/coordination-demo";
import { useRouter } from "next/navigation";

const pageSize = 8;

export function ClassDetail({ id }: { id: string }) {
  const data = useCoordinationData();
  const router = useRouter();
  const item = data.classes.find((entry) => entry.id === id);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [editingClass, setEditingClass] = useState(false);
  const [deletingClass, setDeletingClass] = useState(false);
  const [editingUser, setEditingUser] = useState<DemoUser | "new" | null>(null);
  const [deletingUser, setDeletingUser] = useState<DemoUser | null>(null);
  const [resettingUser, setResettingUser] = useState<DemoUser | null>(null);

  if (!item) return <div className="coord-page"><div className="coord-not-found"><Icon name="classes" size={32}/><h1>Turma não encontrada</h1><p>Confira se a turma está cadastrada nesta escola.</p><Link className="coord-button primary" href="/coordenacao/turmas">Voltar para turmas</Link></div></div>;

  const students = data.users.filter((user) => user.role === "STUDENT" && user.classId === id);
  const teachers = item.teacherIds.map((teacherId) => data.users.find((user) => user.id === teacherId)).filter((user): user is DemoUser => Boolean(user));
  const normalized = query.trim().toLocaleLowerCase("pt-BR");
  const filtered = students.filter((user) => (status === "all" || user.status === status) && (!normalized || `${user.firstName} ${user.lastName} ${user.accessCode}`.toLocaleLowerCase("pt-BR").includes(normalized))).sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`, "pt-BR"));
  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return <div className="coord-page"><div className="coord-breadcrumb"><Link href="/coordenacao/turmas">Turmas</Link><Icon name="chevron" size={14}/><span>{item.name}</span></div><div className="coord-page-intro"><div><span className="coord-eyebrow">DETALHES DA TURMA</span><h1>{item.name}</h1><p>{item.gradeYear}º ano · {item.shift} · Ano letivo {item.academicYear}</p></div><div className="coord-intro-actions"><Link className="coord-button secondary" href={`/coordenacao/relatorios?classId=${item.id}`}><Icon name="chart" size={16}/> Relatório da turma</Link><button className="coord-button secondary" type="button" onClick={() => setEditingClass(true)}><Icon name="edit" size={16}/> Editar turma</button><button className="coord-button danger-outline" type="button" onClick={() => setDeletingClass(true)}><Icon name="trash" size={16}/> Excluir</button></div></div>
    <section className="coord-detail-summary"><div><span className="coord-detail-icon blue"><Icon name="users" size={22}/></span><span><small>ALUNOS MATRICULADOS</small><strong>{students.length}</strong></span></div><div><span className="coord-detail-icon violet"><Icon name="profile" size={22}/></span><span><small>PROFESSORES ASSOCIADOS</small><strong>{teachers.length}</strong></span></div><div><span className="coord-detail-icon teal"><Icon name="calendar" size={22}/></span><span><small>SITUAÇÃO DA TURMA</small><StatusBadge status={item.status}/></span></div></section>
    <section className="coord-panel coord-teachers-panel"><div className="coord-panel-heading"><div><span className="coord-eyebrow">EQUIPE DOCENTE</span><h2>Professores da turma</h2><p>Uma turma pode ter mais de um professor associado.</p></div><button className="coord-text-link" type="button" onClick={() => setEditingClass(true)}><Icon name="edit" size={16}/> Gerenciar vínculos</button></div><div className="coord-teachers-list">{teachers.length ? teachers.map((teacher) => <div key={teacher.id} className="coord-teacher-item"><span className="coord-mini-avatar teacher">{teacher.firstName[0]}{teacher.lastName[0]}</span><span><strong>{teacher.firstName} {teacher.lastName}</strong><small>{teacher.email}</small></span><StatusBadge status={teacher.status}/></div>) : <div className="coord-empty compact"><Icon name="profile" size={21}/><strong>Nenhum professor associado</strong><p>Use “Gerenciar vínculos” para selecionar professores.</p></div>}</div></section>
    <section className="coord-directory"><div className="coord-directory-head"><div><span className="coord-eyebrow">MATRÍCULAS</span><h2>Alunos da turma <span>{students.length}</span></h2></div><button className="coord-button primary" type="button" onClick={() => setEditingUser("new")}><Icon name="plus" size={17}/> Novo aluno</button></div><div className="coord-filters"><label className="coord-search"><Icon name="search" size={18}/><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Buscar aluno ou código de acesso" aria-label="Buscar alunos da turma" /></label><label className="coord-select-wrap"><Icon name="filter" size={16}/><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Filtrar alunos por situação"><option value="all">Todas as situações</option><option value="ativo">Ativos</option><option value="inativo">Inativos</option></select></label></div><div className="coord-table-scroll"><table className="coord-table coord-students-table"><thead><tr><th>Aluno</th><th>Código de acesso</th><th>Cadastro</th><th>Situação</th><th><span className="sr-only">Ações</span></th></tr></thead><tbody>{shown.map((user) => <tr key={user.id}><td><div className="coord-person"><span className="coord-mini-avatar student">{user.firstName[0]}{user.lastName[0]}</span><span><strong>{user.firstName} {user.lastName}</strong><small>Aluno da {item.name}</small></span></div></td><td className="coord-id-cell">{user.accessCode}</td><td>{new Date(`${user.createdAt}T12:00:00`).toLocaleDateString("pt-BR")}</td><td><StatusBadge status={user.status}/></td><td><div className="coord-row-actions"><button type="button" aria-label={`Editar ${user.firstName} ${user.lastName}`} title="Editar" onClick={() => setEditingUser(user)}><Icon name="edit" size={17}/></button><button type="button" aria-label={`Redefinir senha de ${user.firstName} ${user.lastName}`} title="Redefinir senha" onClick={() => setResettingUser(user)}><Icon name="lock" size={17}/></button><button type="button" className="delete" aria-label={`Excluir ${user.firstName} ${user.lastName}`} title="Excluir" onClick={() => setDeletingUser(user)}><Icon name="trash" size={17}/></button></div></td></tr>)}</tbody></table>{shown.length === 0 && <div className="coord-empty"><Icon name="users" size={24}/><strong>Nenhum aluno encontrado</strong><p>Cadastre um aluno ou ajuste os filtros.</p></div>}</div><Pagination page={safePage} pageSize={pageSize} total={filtered.length} onPageChange={setPage}/></section>
    {editingClass && <ClassFormDialog item={item} data={data} onClose={() => setEditingClass(false)}/>}
    {deletingClass && <DeleteClassDialog item={item} data={data} onClose={() => setDeletingClass(false)} onDeleted={() => router.push("/coordenacao/turmas")}/>}
    {editingUser && <UserFormDialog user={editingUser === "new" ? undefined : editingUser} data={data} initialRole="STUDENT" classContext={id} onClose={() => setEditingUser(null)}/>}
    {deletingUser && <DeleteUserDialog user={deletingUser} data={data} onClose={() => setDeletingUser(null)}/>}
    {resettingUser && <ResetPasswordDialog user={resettingUser} onClose={() => setResettingUser(null)}/>}
  </div>;
}
