"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Icon } from "@/components/icons";
import { QuestionPreview } from "@/components/teacher-questions";
import { activityState, submissionStatus, useTeacher } from "@/lib/teacher-demo";
import { gameTitle } from "@/lib/game-catalog";
import { FlashReport } from "@/components/tabuada-flash-report";
import { useRouter } from "next/navigation";

export function TeacherActivityDetail({ id }: { id: string }) {
  const { data, identity, ready, setActivityStatus, deleteActivity } = useTeacher();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const activity = data.activities.find(item => item.id === id && item.teacherId === identity.id);
  if (!activity) return <div className="teacher-page"><Link href="/professor/atividades" className="teacher-breadcrumb">← Atividades</Link><div className="teacher-empty">{ready ? "Atividade não encontrada." : "Carregando atividade..."}</div></div>;
  const submissions = data.submissions.filter(item => item.activityId === id);
  const group = data.classes.find(item => item.id === activity.classId) ?? { name: activity.className ?? "Turma histórica", students: submissions.map(item => ({ id: item.studentId, name: item.studentName ?? "Aluno", accessCode: item.studentAccessCode ?? "" })) };
  const answered = submissions.length;
  const awaiting = submissions.filter(item => submissionStatus(activity, item) === "AWAITING_REVIEW").length;
  const pending = Math.max(0, (group?.students.length ?? 0) - submissions.length);
  const state = activityState(activity);
  const changeStatus = async (status: typeof activity.status) => {
    setUpdating(true);
    try { await setActivityStatus(id, status); toast.success(status === "OPEN" ? "Atividade aberta" : "Atividade fechada"); }
    catch (cause) { toast.error(cause instanceof Error ? cause.message : "Não foi possível alterar a atividade."); }
    finally { setUpdating(false); }
  };
  const remove = async () => {
    if (!window.confirm(submissions.length ? "Esta atividade tem respostas. Ela será arquivada e o histórico será preservado. Continuar?" : "Excluir esta atividade e todas as questões geradas?")) return;
    setUpdating(true);
    try { const result = await deleteActivity(id); toast.success(result.archived ? "Atividade arquivada" : "Atividade excluída"); router.push("/professor/atividades"); }
    catch (cause) { toast.error(cause instanceof Error ? cause.message : "Não foi possível excluir a atividade."); }
    finally { setUpdating(false); }
  };
  return <div className="teacher-page"><div className="teacher-breadcrumb"><Link href="/professor/atividades">Atividades</Link><Icon name="chevron" size={15}/><span>{activity.title}</span></div><div className="teacher-page-head"><div><span className="teacher-eyebrow">ACOMPANHAMENTO DA ATIVIDADE</span><h1>{activity.title}</h1><p>{activity.description}</p></div><div className="teacher-head-actions"><button type="button" className="teacher-button teacher-button-secondary" onClick={() => setDrawerOpen(true)}><Icon name="eye" size={17}/> Ver questões</button>{activity.game === "TABUADA_FLASH" && <><Link href={`/professor/atividades/novo-tabuada-flash?from=${id}`} className="teacher-button teacher-button-secondary">Gerar outra</Link>{!activity.archivedAt && <button type="button" className="teacher-button teacher-button-danger" disabled={updating} onClick={() => void remove()}>Excluir</button>}</>}{!activity.archivedAt && (state === "Aberta" || state === "Agendada" ? <button type="button" className="teacher-button teacher-button-primary" disabled={updating} onClick={() => void changeStatus("CLOSED")}><Icon name="lock" size={17}/> Fechar atividade</button> : <button type="button" className="teacher-button teacher-button-primary" disabled={updating} onClick={() => void changeStatus("OPEN")}><Icon name="check" size={17}/> Abrir atividade</button>)}</div></div>
    <div className="teacher-stat-grid teacher-four-stats"><div><span>Alunos da turma</span><strong>{group?.students.length ?? 0}</strong></div><div><span>Respondidos</span><strong>{answered}</strong></div><div><span>Aguardando correção</span><strong>{awaiting}</strong></div><div><span>Pendentes</span><strong>{pending}</strong></div></div>
    <section className="teacher-panel teacher-detail-overview"><div className="teacher-section-head"><div><span className="teacher-eyebrow">VISÃO GERAL</span><h2>Detalhes</h2></div><span className={`teacher-status status-${state.toLowerCase()}`}>{activity.archivedAt ? "Arquivada" : state}</span></div><div className="teacher-detail-grid"><div><span>Turma</span><strong>{group?.name ?? "Turma não encontrada"}</strong></div><div><span>Minigame</span><strong>{gameTitle(activity.game)}</strong></div><div><span>Tema</span><strong>{activity.topic || "Não informado"}</strong></div><div><span>Questões</span><strong>{activity.questions.length}</strong></div><div><span>Abre em</span><strong>{new Date(activity.opensAt).toLocaleString("pt-BR")}</strong></div><div><span>Fecha em</span><strong>{new Date(activity.closesAt).toLocaleString("pt-BR")}</strong></div></div></section>
    {activity.game === "TABUADA_FLASH" && <FlashReport activity={activity} submissions={submissions}/>}
    <section className="teacher-panel"><div className="teacher-section-head"><div><span className="teacher-eyebrow">PROGRESSO DA TURMA</span><h2>Respostas dos alunos</h2></div><span className="teacher-muted">{submissions.length} de {group?.students.length ?? 0} enviaram</span></div><div className="teacher-table-wrap"><table className="teacher-table"><thead><tr><th>Aluno</th><th>Envio</th><th>Questões</th><th>Situação</th><th><span className="sr-only">Acessar resposta</span></th></tr></thead><tbody>{group?.students.map(student => { const submission = submissions.find(item => item.studentId === student.id); const status = submissionStatus(activity, submission); return <tr key={student.id}><td><strong>{student.name}</strong><small className="teacher-cell-subtitle">{student.accessCode}</small></td><td>{submission ? new Date(submission.submittedAt).toLocaleString("pt-BR") : "—"}</td><td>{submission ? `${submission.answers.length}/${activity.questions.length}` : "—"}</td><td><span className={`teacher-status ${status === "PENDING" ? "status-pendente" : status === "AWAITING_REVIEW" ? "status-aguardando" : "status-aberta"}`}>{status === "PENDING" ? "Pendente" : status === "AWAITING_REVIEW" ? "Aguardando correção" : "Respondido"}</span></td><td>{submission && <Link className="teacher-icon-link" href={`/professor/atividades/${id}/${submission.id}`} aria-label={`Ver resposta de ${student.name}`}><Icon name="arrow" size={17}/></Link>}</td></tr>; })}</tbody></table>{!group && <p className="teacher-empty">Turma não encontrada.</p>}</div></section>
    {drawerOpen && <div className="teacher-drawer-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setDrawerOpen(false); }}><aside className="teacher-library-drawer" aria-label="Questões da atividade"><div className="teacher-drawer-head"><div><span className="teacher-eyebrow">ATIVIDADE</span><h2>Questões</h2><p>{activity.questions.length} questões · gabarito do professor</p></div><button type="button" onClick={() => setDrawerOpen(false)} aria-label="Fechar questões"><Icon name="close" size={19}/></button></div><div className="teacher-drawer-list">{activity.questions.map((question, index) => <article className="teacher-library-item" key={question.id}><span className="teacher-question-number">QUESTÃO {index + 1}</span><QuestionPreview question={question}/></article>)}</div></aside></div>}
  </div>;
}
