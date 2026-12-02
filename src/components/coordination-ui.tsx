"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import {
  createDemoId, createStudentCode, deleteClass, deleteUser, resetUserPassword, roleLabel, upsertClass, upsertUser,
  type CoordinationData, type DemoClass, type DemoUser, type RecordStatus, type UserRole,
} from "@/lib/coordination-demo";

export function CoordinationModal({ title, description, children, onClose, compact = false }: { title: string; description?: string; children: ReactNode; onClose: () => void; compact?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  return <dialog ref={ref} className={`coord-dialog ${compact ? "compact" : ""}`} onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }} aria-labelledby="coord-dialog-title">
    <div className="coord-dialog-header"><div><span className="coord-eyebrow">GESTÃO DA ESCOLA</span><h2 id="coord-dialog-title">{title}</h2>{description && <p>{description}</p>}</div><button type="button" className="coord-icon-button" onClick={onClose} aria-label="Fechar janela"><Icon name="close" size={18}/></button></div>
    {children}
  </dialog>;
}

export function Pagination({ page, pageSize, total, onPageChange }: { page: number; pageSize: number; total: number; onPageChange: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, pages);
  const first = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const last = Math.min(total, safePage * pageSize);
  return <div className="coord-pagination"><span>Mostrando <strong>{first}–{last}</strong> de <strong>{total}</strong></span><div><button type="button" onClick={() => onPageChange(safePage - 1)} disabled={safePage <= 1} aria-label="Página anterior"><Icon name="chevron" size={16} className="coord-flip"/></button><span>Página {safePage} de {pages}</span><button type="button" onClick={() => onPageChange(safePage + 1)} disabled={safePage >= pages} aria-label="Próxima página"><Icon name="chevron" size={16}/></button></div></div>;
}

export function StatusBadge({ status }: { status: RecordStatus }) {
  return <span className={`coord-status ${status}`}><i/>{status === "ativo" ? "Ativo" : "Inativo"}</span>;
}

export function UserFormDialog({ user, data, initialRole = "TEACHER", classContext, onClose }: { user?: DemoUser; data: CoordinationData; initialRole?: UserRole; classContext?: string; onClose: () => void }) {
  const [role, setRole] = useState<UserRole>(user?.role ?? initialRole);
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [classId, setClassId] = useState(user?.classId ?? classContext ?? "");
  const [status, setStatus] = useState<RecordStatus>(user?.status ?? "ativo");
  const [error, setError] = useState("");
  const isStudent = role === "STUDENT";

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedFirst || !trimmedLast) { setError("Informe nome e sobrenome."); return; }
    if (!isStudent && !trimmedEmail) { setError("Informe o email institucional."); return; }
    if (!isStudent && data.users.some((entry) => entry.id !== user?.id && entry.email.toLowerCase() === trimmedEmail)) { setError("Este email já está cadastrado."); return; }
    if (user?.role === "COORDINATOR" && user.status === "ativo" && status === "inativo" && data.users.filter((entry) => entry.role === "COORDINATOR" && entry.status === "ativo").length <= 1) { setError("A escola precisa manter ao menos um coordenador ativo."); return; }
    let accessCode = user?.accessCode ?? "";
    if (isStudent && !user) {
      try { accessCode = createStudentCode(data.users); }
      catch { setError("Não foi possível gerar um código de acesso. Tente novamente."); return; }
    }
    upsertUser({
      id: user?.id ?? createDemoId(), firstName: trimmedFirst, lastName: trimmedLast, role, status,
      email: isStudent ? "" : trimmedEmail, accessCode: isStudent ? accessCode : "",
      classId: isStudent ? classId || null : null, createdAt: user?.createdAt ?? new Date().toISOString().slice(0, 10),
    });
    toast.success(user ? "Cadastro atualizado" : `${roleLabel[role]} cadastrado`, { description: isStudent && !user ? `Código de acesso: ${accessCode}` : "Alterações salvas nesta prévia do navegador." });
    onClose();
  };

  return <CoordinationModal title={user ? "Editar usuário" : "Novo usuário"} description={user ? "Atualize os dados do cadastro." : "Preencha os dados para incluir uma pessoa na escola."} onClose={onClose}>
    <form className="coord-form" onSubmit={submit}>
      <div className="coord-form-grid"><label>Perfil<select value={role} onChange={(event) => { setRole(event.target.value as UserRole); setError(""); }} disabled={Boolean(user) || Boolean(classContext)}><option value="TEACHER">Professor</option><option value="COORDINATOR">Coordenação</option><option value="STUDENT">Aluno</option></select></label><label>Situação<select value={status} onChange={(event) => setStatus(event.target.value as RecordStatus)}><option value="ativo">Ativo</option><option value="inativo">Inativo</option></select></label></div>
      <div className="coord-form-grid"><label>Nome<input value={firstName} onChange={(event) => setFirstName(event.target.value)} placeholder="Ex.: Ana" maxLength={80} required /></label><label>Sobrenome<input value={lastName} onChange={(event) => setLastName(event.target.value)} placeholder="Ex.: Ribeiro" maxLength={80} required /></label></div>
      {isStudent ? <><label>Turma<select value={classId} onChange={(event) => setClassId(event.target.value)}><option value="">Sem turma</option>{data.classes.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.shift}</option>)}</select></label>{user && <label>Código de acesso<input value={user.accessCode} readOnly /></label>}</> : <label>Email institucional<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nome@escola.edu.br" maxLength={160} required /></label>}
      {!user && <p className="coord-form-hint"><Icon name="lock" size={16}/> No sistema futuro, o primeiro acesso exigirá troca da senha inicial. Esta prévia não cria credenciais.</p>}
      {error && <p className="coord-form-error" role="alert">{error}</p>}
      <div className="coord-dialog-actions"><button type="button" className="coord-button secondary" onClick={onClose}>Cancelar</button><button type="submit" className="coord-button primary"><Icon name="check" size={17}/>{user ? "Salvar alterações" : "Criar usuário"}</button></div>
    </form>
  </CoordinationModal>;
}

export function ClassFormDialog({ item, data, onClose }: { item?: DemoClass; data: CoordinationData; onClose: () => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [gradeYear, setGradeYear] = useState(item?.gradeYear ?? 1);
  const [academicYear, setAcademicYear] = useState(item?.academicYear ?? 2026);
  const [shift, setShift] = useState<DemoClass["shift"]>(item?.shift ?? "Manhã");
  const [status, setStatus] = useState<RecordStatus>(item?.status ?? "ativo");
  const [teacherIds, setTeacherIds] = useState<string[]>(item?.teacherIds ?? []);
  const [error, setError] = useState("");
  const teachers = data.users.filter((user) => user.role === "TEACHER" && (user.status === "ativo" || teacherIds.includes(user.id)));
  const toggleTeacher = (id: string) => setTeacherIds((current) => current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) { setError("Informe o nome da turma."); return; }
    if (data.classes.some((entry) => entry.id !== item?.id && entry.name.toLowerCase() === trimmed.toLowerCase() && entry.academicYear === academicYear)) { setError("Já existe uma turma com este nome neste ano letivo."); return; }
    upsertClass({ id: item?.id ?? createDemoId(), name: trimmed, gradeYear, academicYear, shift, status, teacherIds });
    toast.success(item ? "Turma atualizada" : "Turma criada", { description: "Alterações salvas nesta prévia do navegador." });
    onClose();
  };
  return <CoordinationModal title={item ? "Editar turma" : "Nova turma"} description="Organize a turma e associe um ou mais professores da escola." onClose={onClose}>
    <form className="coord-form" onSubmit={submit}>
      <label>Nome da turma<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: 3º ano B" maxLength={80} required /></label>
      <div className="coord-form-grid"><label>Ano escolar<select value={gradeYear} onChange={(event) => setGradeYear(Number(event.target.value))}>{[1, 2, 3, 4, 5].map((year) => <option key={year} value={year}>{year}º ano</option>)}</select></label><label>Ano letivo<input type="number" min="2020" max="2100" value={academicYear} onChange={(event) => setAcademicYear(Number(event.target.value))} required /></label></div>
      <div className="coord-form-grid"><label>Turno<select value={shift} onChange={(event) => setShift(event.target.value as DemoClass["shift"])}><option>Manhã</option><option>Tarde</option></select></label><label>Situação<select value={status} onChange={(event) => setStatus(event.target.value as RecordStatus)}><option value="ativo">Ativa</option><option value="inativo">Inativa</option></select></label></div>
      <fieldset className="coord-teacher-field"><legend>Professores associados <span>(opcional)</span></legend><div>{teachers.map((teacher) => <label key={teacher.id}><input type="checkbox" checked={teacherIds.includes(teacher.id)} onChange={() => toggleTeacher(teacher.id)}/><span className="coord-mini-avatar">{teacher.firstName[0]}{teacher.lastName[0]}</span><span>{teacher.firstName} {teacher.lastName}</span></label>)}</div></fieldset>
      {error && <p className="coord-form-error" role="alert">{error}</p>}
      <div className="coord-dialog-actions"><button type="button" className="coord-button secondary" onClick={onClose}>Cancelar</button><button type="submit" className="coord-button primary"><Icon name="check" size={17}/>{item ? "Salvar alterações" : "Criar turma"}</button></div>
    </form>
  </CoordinationModal>;
}

export function DeleteUserDialog({ user, data, onClose }: { user: DemoUser; data: CoordinationData; onClose: () => void }) {
  const [error, setError] = useState("");
  const confirm = () => {
    if (user.role === "COORDINATOR" && user.status === "ativo" && data.users.filter((entry) => entry.role === "COORDINATOR" && entry.status === "ativo").length <= 1) { setError("A escola precisa manter ao menos um coordenador ativo."); return; }
    deleteUser(user.id);
    toast.success("Usuário removido da prévia");
    onClose();
  };
  return <CoordinationModal title="Excluir usuário?" description={`O cadastro de ${user.firstName} ${user.lastName} será removido desta prévia.`} onClose={onClose} compact><p className="coord-delete-note">No backend futuro, registros com histórico de atividades deverão ser inativados para preservar os dados pedagógicos.</p>{error && <p className="coord-form-error" role="alert">{error}</p>}<div className="coord-dialog-actions"><button type="button" className="coord-button secondary" onClick={onClose}>Cancelar</button><button type="button" className="coord-button danger" onClick={confirm}><Icon name="trash" size={16}/> Excluir usuário</button></div></CoordinationModal>;
}

export function ResetPasswordDialog({ user, onClose }: { user: DemoUser; onClose: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await resetUserPassword(user.id);
      toast.success("Senha redefinida", { description: `${user.firstName} deverá usar 12345678 e criar uma nova senha no próximo acesso.` });
      onClose();
      if (result.signedOut) { router.replace("/login"); router.refresh(); }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível redefinir a senha.");
      setBusy(false);
    }
  };

  return <CoordinationModal title="Redefinir senha?" description={`A senha de ${user.firstName} ${user.lastName} voltará para 12345678.`} onClose={onClose} compact>
    <p className="coord-delete-note">Todas as sessões abertas serão encerradas. No próximo acesso, será obrigatório criar uma nova senha.</p>
    {error && <p className="coord-form-error" role="alert">{error}</p>}
    <div className="coord-dialog-actions"><button type="button" className="coord-button secondary" onClick={onClose} disabled={busy}>Cancelar</button><button type="button" className="coord-button primary" onClick={confirm} disabled={busy}><Icon name="lock" size={16}/>{busy ? "Redefinindo..." : "Redefinir senha"}</button></div>
  </CoordinationModal>;
}

export function DeleteClassDialog({ item, data, onClose, onDeleted }: { item: DemoClass; data: CoordinationData; onClose: () => void; onDeleted?: () => void }) {
  const enrolled = data.users.filter((user) => user.role === "STUDENT" && user.classId === item.id).length;
  const confirm = () => { deleteClass(item.id); toast.success("Turma removida da prévia"); onClose(); onDeleted?.(); };
  return <CoordinationModal title="Excluir turma?" description={`${item.name} será removida desta prévia.`} onClose={onClose} compact><p className="coord-delete-note">{enrolled > 0 ? `${enrolled} aluno${enrolled === 1 ? " ficará" : "s ficarão"} sem turma nesta demonstração. ` : ""}No backend, turmas com histórico deverão ser arquivadas.</p><div className="coord-dialog-actions"><button type="button" className="coord-button secondary" onClick={onClose}>Cancelar</button><button type="button" className="coord-button danger" onClick={confirm}><Icon name="trash" size={16}/> Excluir turma</button></div></CoordinationModal>;
}
