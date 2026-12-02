"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/icons";
import { QuestionEditor, QuestionPreview, TeacherPagination } from "@/components/teacher-questions";
import { blankQuestion, cloneQuestion, difficultyLabel, questionTypeLabel, useTeacher, type GlobalQuestion, type Question } from "@/lib/teacher-demo";

const pageSize = 9;
function valid(question: Question) { return !!question.prompt.trim() && !!question.topic.trim() && (question.type !== "OBJECTIVE" || (question.options.length >= 2 && question.options.every(value => value.trim()) && question.correctOption >= 0 && question.correctOption < question.options.length)) && (question.type !== "TRUE_FALSE" || question.correctBoolean !== null); }
export default function QuestionBankPage() {
  const { identity, data, saveGlobal, deleteGlobal, ready } = useTeacher();
  const [tab, setTab] = useState<"all" | "mine">("all");
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState("all");
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<GlobalQuestion | null>(null);
  const [editing, setEditing] = useState<GlobalQuestion | null>(null);
  const [draftQuestion, setDraftQuestion] = useState<Question | null>(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const mine = data.globals.filter(item => item.authorId === identity.id);
  const filtered = data.globals.filter(item => (tab === "mine" ? item.authorId === identity.id : item.status === "PUBLISHED") && (grade === "all" || item.question.gradeYear === Number(grade)) && (type === "all" || item.question.type === type) && (!query.trim() || `${item.question.topic} ${item.question.prompt} ${item.authorName} ${item.schoolName}`.toLocaleLowerCase("pt-BR").includes(query.trim().toLocaleLowerCase("pt-BR")))).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const resetPage = () => setPage(1);
  const startCreate = () => { setEditing(null); setDraftQuestion(blankQuestion()); setFormError(""); };
  const startEdit = (item: GlobalQuestion) => { if (item.authorId !== identity.id) return; setEditing(item); setDraftQuestion(cloneQuestion(item.question)); setFormError(""); setDetail(null); };
  const save = async (status: GlobalQuestion["status"]) => {
    if (saving) return;
    if (!draftQuestion || !valid(draftQuestion)) { setFormError("Complete enunciado e assunto; informe alternativas e marque o gabarito quando necessário."); return; }
    const item: GlobalQuestion = { id: editing?.id ?? crypto.randomUUID(), authorId: identity.id, authorName: `${identity.firstName} ${identity.lastName}`, schoolName: identity.schoolName, status, createdAt: editing?.createdAt ?? new Date().toISOString(), question: { ...draftQuestion, id: editing?.question.id ?? crypto.randomUUID(), sourceGlobalId: undefined } };
    setSaving(true); setFormError("");
    try { await saveGlobal(item); setDraftQuestion(null); setEditing(null); toast.success(status === "PUBLISHED" ? "Questão publicada no banco global" : "Questão salva como rascunho"); }
    catch (cause) { setFormError(cause instanceof Error ? cause.message : "Não foi possível salvar a questão."); }
    finally { setSaving(false); }
  };
  const updateStatus = async (item: GlobalQuestion, status: GlobalQuestion["status"]) => {
    if (item.authorId !== identity.id || saving) return;
    setSaving(true);
    try { await saveGlobal({ ...item, status }); setDetail(null); toast.success(status === "PUBLISHED" ? "Questão publicada" : "Questão voltou para rascunho"); }
    catch (cause) { toast.error(cause instanceof Error ? cause.message : "Não foi possível alterar a publicação."); }
    finally { setSaving(false); }
  };
  const remove = async (item: GlobalQuestion) => {
    if (item.authorId !== identity.id || saving || !window.confirm("Excluir esta questão do banco global? As cópias já usadas em atividades serão mantidas.")) return;
    setSaving(true);
    try { await deleteGlobal(item.id); setDetail(null); toast.success("Questão excluída"); }
    catch (cause) { toast.error(cause instanceof Error ? cause.message : "Não foi possível excluir a questão."); }
    finally { setSaving(false); }
  };
  return <div className="teacher-page"><div className="teacher-page-head"><div><span className="teacher-eyebrow">COLABORAÇÃO ENTRE ESCOLAS</span><h1>Banco de questões</h1><p>Explore as questões publicadas e contribua com as suas.</p></div><button type="button" className="teacher-button teacher-button-primary" onClick={startCreate}><Icon name="plus" size={17}/> Criar questão global</button></div>
    <div className="teacher-stat-grid"><div><span>Questões publicadas</span><strong>{data.globals.filter(item => item.status === "PUBLISHED").length}</strong></div><div><span>Minhas publicadas</span><strong>{mine.filter(item => item.status === "PUBLISHED").length}</strong></div><div><span>Meus rascunhos</span><strong>{mine.filter(item => item.status === "DRAFT").length}</strong></div></div>
    <section className="teacher-panel"><div className="teacher-section-head"><div><span className="teacher-eyebrow">EXPLORE E CONTRIBUA</span><h2>Questões disponíveis</h2></div></div><div className="teacher-tabs" role="tablist" aria-label="Visualizar questões"><button type="button" role="tab" aria-selected={tab === "all"} className={tab === "all" ? "active" : ""} onClick={() => { setTab("all"); resetPage(); }}>Todas as questões</button><button type="button" role="tab" aria-selected={tab === "mine"} className={tab === "mine" ? "active" : ""} onClick={() => { setTab("mine"); resetPage(); }}>Minhas questões <span>{mine.length}</span></button></div><div className="teacher-filter-row"><label className="teacher-search"><Icon name="search" size={17}/><input value={query} onChange={event => { setQuery(event.target.value); resetPage(); }} placeholder="Buscar assunto, enunciado ou autor" aria-label="Pesquisar questões"/></label><select value={grade} onChange={event => { setGrade(event.target.value); resetPage(); }} aria-label="Filtrar série"><option value="all">Todas as séries</option>{[1,2,3,4,5].map(year => <option key={year} value={year}>{year}º ano</option>)}</select><select value={type} onChange={event => { setType(event.target.value); resetPage(); }} aria-label="Filtrar tipo"><option value="all">Todos os tipos</option><option value="OBJECTIVE">Objetiva</option><option value="SUBJECTIVE">Subjetiva</option><option value="TRUE_FALSE">Verdadeiro ou falso</option></select></div>
    <div className="teacher-bank-grid">{shown.map(item => <article className="teacher-bank-card" key={item.id}><div className="teacher-bank-card-top"><span className="teacher-topic">{item.question.topic}</span>{tab === "mine" && <span className={`teacher-status ${item.status === "PUBLISHED" ? "status-aberta" : "status-rascunho"}`}>{item.status === "PUBLISHED" ? "Publicada" : "Rascunho"}</span>}</div><h3>{item.question.prompt}</h3><div className="teacher-question-tags"><span>{questionTypeLabel[item.question.type]}</span><span>{item.question.gradeYear}º ano</span><span>{difficultyLabel[item.question.difficulty]}</span></div><div className="teacher-bank-card-foot"><small>{item.authorName}<br/>{item.schoolName}</small><button type="button" className="teacher-text-button" onClick={() => setDetail(item)}>Ver questão <Icon name="arrow" size={15}/></button></div>{item.authorId === identity.id && <div className="teacher-bank-actions"><button type="button" onClick={() => startEdit(item)}><Icon name="edit" size={15}/> Editar</button><button type="button" onClick={() => updateStatus(item, item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED")}>{item.status === "PUBLISHED" ? "Voltar a rascunho" : "Publicar"}</button><button type="button" className="danger" onClick={() => remove(item)}><Icon name="trash" size={15}/> Excluir</button></div>}</article>)}</div>{!ready ? <p className="teacher-empty">Carregando questões...</p> : filtered.length === 0 && <p className="teacher-empty">Nenhuma questão encontrada. Ajuste os filtros ou crie uma questão.</p>}<TeacherPagination page={safePage} pageSize={pageSize} total={filtered.length} onPage={setPage}/></section>
    {detail && <div className="teacher-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setDetail(null); }}><div className="teacher-modal" role="dialog" aria-modal="true" aria-label="Detalhes da questão"><div className="teacher-modal-head"><div><span className="teacher-eyebrow">QUESTÃO GLOBAL</span><h2>Detalhes da questão</h2></div><button type="button" onClick={() => setDetail(null)} aria-label="Fechar detalhes"><Icon name="close" size={19}/></button></div><QuestionPreview question={detail.question}/><p className="teacher-modal-author">Criada por <strong>{detail.authorName}</strong> · {detail.schoolName}</p>{detail.authorId === identity.id && <div className="teacher-form-footer"><button type="button" className="teacher-button teacher-button-secondary" onClick={() => startEdit(detail)}><Icon name="edit" size={16}/> Editar</button><button type="button" className="teacher-button teacher-button-primary" onClick={() => updateStatus(detail, detail.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED")}>{detail.status === "PUBLISHED" ? "Voltar a rascunho" : "Publicar"}</button></div>}</div></div>}
    {draftQuestion && <div className="teacher-modal-backdrop"><div className="teacher-modal teacher-editor-modal" role="dialog" aria-modal="true" aria-label={editing ? "Editar questão global" : "Criar questão global"}><div className="teacher-modal-head"><div><span className="teacher-eyebrow">BANCO GLOBAL</span><h2>{editing ? "Editar questão" : "Criar questão global"}</h2><p>Seu nome e escola aparecerão para outros professores quando ela for publicada.</p></div><button type="button" onClick={() => setDraftQuestion(null)} aria-label="Fechar editor"><Icon name="close" size={19}/></button></div><form onSubmit={event => { event.preventDefault(); save("DRAFT"); }}><QuestionEditor question={draftQuestion} number={1} onChange={setDraftQuestion}/>{formError && <p className="teacher-form-error" role="alert">{formError}</p>}<div className="teacher-form-footer"><button type="button" className="teacher-button teacher-button-secondary" onClick={() => setDraftQuestion(null)}>Cancelar</button><button type="submit" className="teacher-button teacher-button-secondary" disabled={saving}>{saving ? "Salvando..." : "Salvar rascunho"}</button><button type="button" className="teacher-button teacher-button-primary" disabled={saving} onClick={() => void save("PUBLISHED")}>Publicar questão</button></div></form></div></div>}
  </div>;
}
