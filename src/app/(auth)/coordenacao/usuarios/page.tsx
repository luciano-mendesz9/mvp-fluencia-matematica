"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { DeleteUserDialog, Pagination, ResetPasswordDialog, StatusBadge, UserFormDialog } from "@/components/coordination-ui";
import { roleLabel, useCoordinationData, type DemoUser, type UserRole } from "@/lib/coordination-demo";

type Tab = "ALL" | UserRole;
const tabs: { key: Tab; label: string }[] = [{ key: "ALL", label: "Todos" }, { key: "TEACHER", label: "Professores" }, { key: "COORDINATOR", label: "Coordenação" }, { key: "STUDENT", label: "Alunos" }];
const pageSize = 10;

export default function UsersPage() {
  const data = useCoordinationData();
  const [tab, setTab] = useState<Tab>("ALL");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [classId, setClassId] = useState("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<DemoUser | "new" | null>(null);
  const [deleting, setDeleting] = useState<DemoUser | null>(null);
  const [resetting, setResetting] = useState<DemoUser | null>(null);
  const normalized = query.trim().toLocaleLowerCase("pt-BR");
  const filtered = data.users.filter((user) => {
    if (tab !== "ALL" && user.role !== tab) return false;
    if (status !== "all" && user.status !== status) return false;
    if (classId !== "all" && user.classId !== classId) return false;
    if (!normalized) return true;
    const className = data.classes.find((item) => item.id === user.classId)?.name ?? "";
    return `${user.firstName} ${user.lastName} ${user.email} ${user.accessCode} ${className}`.toLocaleLowerCase("pt-BR").includes(normalized);
  }).sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`, "pt-BR"));
  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const switchTab = (next: Tab) => { setTab(next); setPage(1); setClassId("all"); };

  return <div className="coord-page"><div className="coord-page-intro"><div><span className="coord-eyebrow">CADASTROS DA ESCOLA</span><h1>Usuários</h1><p>Gerencie professores, coordenadores e alunos em uma lista única, independentemente da turma.</p></div><button className="coord-button primary" type="button" onClick={() => setEditing("new")}><Icon name="plus" size={17}/> Novo usuário</button></div>
    <section className="coord-directory"><div className="coord-directory-head"><div><span className="coord-eyebrow">BANCO DE USUÁRIOS</span><h2>Pessoas cadastradas <span>{data.users.length}</span></h2></div><p>Busque, filtre e atualize os registros da sua escola.</p></div>
      <div className="coord-tabs" role="tablist" aria-label="Tipo de usuário">{tabs.map((item) => <button key={item.key} type="button" role="tab" aria-selected={tab === item.key} className={tab === item.key ? "active" : ""} onClick={() => switchTab(item.key)}>{item.label}<span>{item.key === "ALL" ? data.users.length : data.users.filter((user) => user.role === item.key).length}</span></button>)}</div>
      <div className="coord-filters"><label className="coord-search"><Icon name="search" size={18}/><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Buscar nome, email, código ou turma" aria-label="Buscar usuários" /></label><label className="coord-select-wrap"><Icon name="filter" size={16}/><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Filtrar por situação"><option value="all">Todas as situações</option><option value="ativo">Ativos</option><option value="inativo">Inativos</option></select></label><label className="coord-select-wrap"><Icon name="classes" size={16}/><select value={classId} onChange={(event) => { setClassId(event.target.value); setPage(1); }} aria-label="Filtrar por turma"><option value="all">Todas as turmas</option>{data.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label></div>
      <div className="coord-table-scroll"><table className="coord-table coord-users-table"><thead><tr><th>Usuário</th><th>Perfil</th><th>Identificação</th><th>Turma</th><th>Situação</th><th><span className="sr-only">Ações</span></th></tr></thead><tbody>{shown.map((user) => <tr key={user.id}><td><div className="coord-person"><span className={`coord-mini-avatar ${user.role.toLowerCase()}`}>{user.firstName[0]}{user.lastName[0]}</span><span><strong>{user.firstName} {user.lastName}</strong><small>Desde {new Date(`${user.createdAt}T12:00:00`).toLocaleDateString("pt-BR")}</small></span></div></td><td><span className={`coord-role ${user.role.toLowerCase()}`}>{roleLabel[user.role]}</span></td><td className="coord-id-cell">{user.role === "STUDENT" ? user.accessCode : user.email}</td><td>{user.classId ? data.classes.find((item) => item.id === user.classId)?.name ?? "—" : "—"}</td><td><StatusBadge status={user.status}/></td><td><div className="coord-row-actions"><button type="button" aria-label={`Editar ${user.firstName} ${user.lastName}`} title="Editar" onClick={() => setEditing(user)}><Icon name="edit" size={17}/></button><button type="button" aria-label={`Redefinir senha de ${user.firstName} ${user.lastName}`} title="Redefinir senha" onClick={() => setResetting(user)}><Icon name="lock" size={17}/></button><button type="button" className="delete" aria-label={`Excluir ${user.firstName} ${user.lastName}`} title="Excluir" onClick={() => setDeleting(user)}><Icon name="trash" size={17}/></button></div></td></tr>)}</tbody></table>{shown.length === 0 && <div className="coord-empty"><Icon name="search" size={24}/><strong>Nenhum usuário encontrado</strong><p>Experimente mudar os filtros ou a busca.</p></div>}</div>
      <Pagination page={safePage} pageSize={pageSize} total={filtered.length} onPageChange={setPage}/>
    </section>
    {editing && <UserFormDialog user={editing === "new" ? undefined : editing} data={data} initialRole={tab === "ALL" ? "TEACHER" : tab} onClose={() => setEditing(null)}/>}
    {deleting && <DeleteUserDialog user={deleting} data={data} onClose={() => setDeleting(null)}/>}
    {resetting && <ResetPasswordDialog user={resetting} onClose={() => setResetting(null)}/>}
  </div>;
}
