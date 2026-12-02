"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Icon } from "@/components/icons";
import { TeacherPagination } from "@/components/teacher-questions";
import { useTeacher, type TeacherClass, type TeacherStudent } from "@/lib/teacher-demo";

const pageSize = 8;

function TeacherDialog({ title, description, children, onClose }: { title: string; description: string; children: ReactNode; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);
  return <dialog ref={dialogRef} className="teacher-student-dialog" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }} aria-labelledby="teacher-student-dialog-title"><div className="teacher-modal-head"><div><span className="teacher-eyebrow">ALUNOS DA TURMA</span><h2 id="teacher-student-dialog-title">{title}</h2><p>{description}</p></div><button type="button" aria-label="Fechar janela" onClick={onClose}><Icon name="close" size={19}/></button></div>{children}</dialog>;
}

function StudentForm({ student, classItem, onSave, onClose }: { student?: TeacherStudent; classItem: TeacherClass; onSave: (student: TeacherStudent) => Promise<{ accessCode?: string }>; onClose: () => void }) {
  const parts = student?.name.trim().split(/\s+/) ?? [];
  const [firstName, setFirstName] = useState(parts[0] ?? "");
  const [lastName, setLastName] = useState(parts.slice(1).join(" "));
  const [status, setStatus] = useState<TeacherStudent["status"]>(student?.status ?? "ACTIVE");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firstName.trim() || !lastName.trim()) { setError("Informe nome e sobrenome."); return; }
    setSaving(true); setError("");
    try {
      const result = await onSave({ id: student?.id ?? crypto.randomUUID(), name: `${firstName.trim()} ${lastName.trim()}`, accessCode: student?.accessCode ?? "", status });
      toast.success(student ? "Aluno atualizado" : "Aluno cadastrado", { description: result.accessCode ? `Código de acesso: ${result.accessCode}. Senha inicial: 12345678.` : undefined });
      onClose();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível salvar o aluno."); setSaving(false); }
  };
  return <TeacherDialog title={student ? "Editar aluno" : "Novo aluno"} description={`Turma ${classItem.name}. O cadastro será salvo na escola.`} onClose={onClose}><form className="teacher-student-form" onSubmit={submit}><div className="teacher-field-row"><label>Nome<input value={firstName} onChange={event => setFirstName(event.target.value)} maxLength={80} placeholder="Ex.: Ana" required/></label><label>Sobrenome<input value={lastName} onChange={event => setLastName(event.target.value)} maxLength={80} placeholder="Ex.: Ribeiro" required/></label></div><div className="teacher-field-row"><label>Turma<input value={classItem.name} readOnly/></label><label>Situação<select value={status} onChange={event => setStatus(event.target.value as TeacherStudent["status"])}><option value="ACTIVE">Ativo</option><option value="INACTIVE">Inativo</option></select></label></div>{student && <label>Código de acesso<input value={student.accessCode} readOnly/></label>}<p className="teacher-form-hint"><Icon name="lock" size={16}/> O novo aluno entra com código de acesso e senha inicial 12345678. No primeiro acesso, deverá trocar a senha.</p>{error && <p className="teacher-form-error" role="alert">{error}</p>}<div className="teacher-form-footer"><button type="button" className="teacher-button teacher-button-secondary" onClick={onClose} disabled={saving}>Cancelar</button><button type="submit" className="teacher-button teacher-button-primary" disabled={saving}><Icon name="check" size={16}/>{saving ? "Salvando..." : student ? "Salvar alterações" : "Adicionar aluno"}</button></div></form></TeacherDialog>;
}

function DeleteStudentDialog({ student, hasHistory, onDelete, onInactivate, onClose }: { student: TeacherStudent; hasHistory: boolean; onDelete: () => Promise<void>; onInactivate: () => Promise<void>; onClose: () => void }) {
  const isInactive = student.status === "INACTIVE";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (action: () => Promise<void>) => { setBusy(true); setError(""); try { await action(); } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível concluir a operação."); setBusy(false); } };
  return <TeacherDialog title={hasHistory ? "Preservar histórico do aluno" : "Excluir aluno?"} description={`${student.name} · ${student.accessCode}`} onClose={onClose}><p className="teacher-delete-note">{hasHistory ? "Este aluno possui respostas registradas. Para manter o histórico, ele pode ser inativado, mas não excluído." : "O cadastro do aluno será removido logicamente da turma e ele perderá o acesso."}</p>{error && <p className="teacher-form-error" role="alert">{error}</p>}<div className="teacher-form-footer"><button type="button" className="teacher-button teacher-button-secondary" disabled={busy} onClick={onClose}>Cancelar</button>{hasHistory ? !isInactive && <button type="button" className="teacher-button teacher-button-primary" disabled={busy} onClick={() => void run(onInactivate)}>Inativar aluno</button> : <button type="button" className="teacher-button teacher-button-danger" disabled={busy} onClick={() => void run(onDelete)}><Icon name="trash" size={16}/> Excluir aluno</button>}</div></TeacherDialog>;
}

function ResetStudentDialog({ student, onReset, onClose }: { student: TeacherStudent; onReset: () => Promise<void>; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const confirm = async () => {
    setBusy(true); setError("");
    try { await onReset(); toast.success("Senha redefinida", { description: `${student.name} deverá entrar com 12345678 e criar uma nova senha.` }); onClose(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível redefinir a senha."); setBusy(false); }
  };
  return <TeacherDialog title="Redefinir senha?" description={`${student.name} · ${student.accessCode}`} onClose={onClose}><p className="teacher-delete-note">A senha voltará para 12345678. Todas as sessões abertas serão encerradas, e o próximo acesso exigirá a criação de uma nova senha.</p>{error && <p className="teacher-form-error" role="alert">{error}</p>}<div className="teacher-form-footer"><button type="button" className="teacher-button teacher-button-secondary" disabled={busy} onClick={onClose}>Cancelar</button><button type="button" className="teacher-button teacher-button-primary" disabled={busy} onClick={() => void confirm()}><Icon name="lock" size={16}/>{busy ? "Redefinindo..." : "Redefinir senha"}</button></div></TeacherDialog>;
}

export function TeacherClassDetail({ id }: { id: string }) {
  const { data, identity, saveStudent, deleteStudent, resetStudentPassword, ready } = useTeacher();
  const item = data.classes.find(entry => entry.id === id);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [editingStudent, setEditingStudent] = useState<TeacherStudent | "new" | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<TeacherStudent | null>(null);
  const [resettingStudent, setResettingStudent] = useState<TeacherStudent | null>(null);
  if (!item) return <div className="teacher-page"><div className="teacher-breadcrumb"><Link href="/professor/turmas">Turmas</Link></div><div className="teacher-panel teacher-class-not-found"><Icon name="classes" size={32}/><h1>Turma não encontrada</h1><p>{ready ? "Confira o endereço ou volte para as suas turmas." : "Carregando turma..."}</p><Link className="teacher-button teacher-button-primary" href="/professor/turmas">Voltar para turmas</Link></div></div>;
  const activities = data.activities.filter(activity => activity.classId === id && activity.teacherId === identity.id);
  const filtered = item.students.filter(student => (status === "all" || (student.status ?? "ACTIVE") === status) && (!query.trim() || `${student.name} ${student.accessCode}`.toLocaleLowerCase("pt-BR").includes(query.trim().toLocaleLowerCase("pt-BR")))).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const hasHistory = (studentId: string) => item.students.some(student => student.id === studentId && student.hasHistory);
  const remove = async (student: TeacherStudent) => { await deleteStudent(id, student.id); setDeletingStudent(null); toast.success("Aluno removido"); };
  const inactivate = async (student: TeacherStudent) => { await saveStudent(id, { ...student, status: "INACTIVE" }); setDeletingStudent(null); toast.success("Aluno inativado"); };
  return <div className="teacher-page"><div className="teacher-breadcrumb"><Link href="/professor/turmas">Turmas</Link><Icon name="chevron" size={15}/><span>{item.name}</span></div><div className="teacher-page-head"><div><span className="teacher-eyebrow">DETALHES DA TURMA</span><h1>{item.name}</h1><p>{item.gradeYear}º ano · {item.shift} · Ano letivo {item.academicYear} · {identity.schoolName}</p></div><Link className="teacher-button teacher-button-secondary" href="/professor/turmas"><Icon name="arrow" size={16} className="teacher-flip"/> Voltar às turmas</Link></div><div className="teacher-stat-grid"><div><span>Alunos matriculados</span><strong>{item.students.length}</strong></div><div><span>Alunos ativos</span><strong>{item.students.filter(student => student.status !== "INACTIVE").length}</strong></div><div><span>Atividades da turma</span><strong>{activities.length}</strong></div></div><section className="teacher-panel"><div className="teacher-section-head"><div><span className="teacher-eyebrow">MATRÍCULAS</span><h2>Alunos da turma <span className="teacher-count">{item.students.length}</span></h2><p>Consulte e organize os alunos vinculados a esta turma.</p></div><button type="button" className="teacher-button teacher-button-primary" onClick={() => setEditingStudent("new")}><Icon name="plus" size={17}/> Novo aluno</button></div><div className="teacher-filter-row"><label className="teacher-search"><Icon name="search" size={17}/><input value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} placeholder="Buscar aluno ou código de acesso" aria-label="Buscar alunos da turma"/></label><select value={status} onChange={event => { setStatus(event.target.value); setPage(1); }} aria-label="Filtrar alunos por situação"><option value="all">Todas as situações</option><option value="ACTIVE">Ativos</option><option value="INACTIVE">Inativos</option></select></div><div className="teacher-table-wrap"><table className="teacher-table"><thead><tr><th>Aluno</th><th>Código de acesso</th><th>Cadastro</th><th>Situação</th><th><span className="sr-only">Ações</span></th></tr></thead><tbody>{shown.map(student => <tr key={student.id}><td><div className="teacher-student-person"><span className="teacher-student-avatar">{student.name.split(/\s+/).slice(0, 2).map(part => part[0]).join("")}</span><strong>{student.name}</strong></div></td><td className="teacher-student-code">{student.accessCode}</td><td>{student.createdAt ? new Date(`${student.createdAt}T12:00:00`).toLocaleDateString("pt-BR") : "—"}</td><td><span className={`teacher-status ${student.status === "INACTIVE" ? "status-fechada" : "status-aberta"}`}>{student.status === "INACTIVE" ? "Inativo" : "Ativo"}</span></td><td><div className="teacher-row-actions"><button type="button" title="Editar aluno" aria-label={`Editar ${student.name}`} onClick={() => setEditingStudent(student)}><Icon name="edit" size={17}/></button><button type="button" title="Redefinir senha" aria-label={`Redefinir senha de ${student.name}`} disabled={student.status === "INACTIVE"} onClick={() => setResettingStudent(student)}><Icon name="lock" size={17}/></button><button type="button" title="Excluir aluno" aria-label={`Excluir ${student.name}`} onClick={() => setDeletingStudent(student)}><Icon name="trash" size={17}/></button></div></td></tr>)}</tbody></table>{shown.length === 0 && <div className="teacher-empty">Nenhum aluno encontrado. Cadastre um aluno ou ajuste os filtros.</div>}</div><TeacherPagination page={safePage} pageSize={pageSize} total={filtered.length} onPage={setPage}/></section>{editingStudent && <StudentForm student={editingStudent === "new" ? undefined : editingStudent} classItem={item} onSave={student => saveStudent(id, student)} onClose={() => setEditingStudent(null)}/>}{resettingStudent && <ResetStudentDialog student={resettingStudent} onReset={() => resetStudentPassword(id, resettingStudent.id)} onClose={() => setResettingStudent(null)}/>}{deletingStudent && <DeleteStudentDialog student={deletingStudent} hasHistory={hasHistory(deletingStudent.id)} onDelete={() => remove(deletingStudent)} onInactivate={() => inactivate(deletingStudent)} onClose={() => setDeletingStudent(null)}/>}</div>;
}
