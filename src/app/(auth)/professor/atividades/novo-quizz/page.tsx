"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Icon } from "@/components/icons";
import { QuestionEditor, QuestionLibraryDrawer } from "@/components/teacher-questions";
import { blankQuestion, cloneQuestion, useTeacher, type Question } from "@/lib/teacher-demo";
import { estimatedSeconds } from "@/lib/contra-o-tempo";

export default function NewQuizPage() {
  const router = useRouter();
  const { data, identity, saveActivity } = useTeacher();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [classId, setClassId] = useState("");
  const [opensAt, setOpensAt] = useState("");
  const [closesAt, setClosesAt] = useState("");
  const [topic, setTopic] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const estimate = estimatedSeconds(questions.filter(item => item.type !== "SUBJECTIVE").map(item => ({ ...item, correctOption: item.correctOption, correctBoolean: item.correctBoolean, type: item.type as "OBJECTIVE" | "TRUE_FALSE" })));
  const updateQuestion = (id: string, next: Question) => setQuestions(current => current.map(item => item.id === id ? next : item));
  const chooseClass = (nextClassId: string) => {
    setClassId(nextClassId);
    const gradeYear = data.classes.find(item => item.id === nextClassId)?.gradeYear;
    if (gradeYear) setQuestions(current => current.map(question => question.sourceGlobalId ? question : { ...question, gradeYear }));
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !description.trim() || !classId || !opensAt || !closesAt) { setError("Preencha título, descrição, turma e datas de abertura e fechamento."); return; }
    if (new Date(opensAt).getTime() >= new Date(closesAt).getTime()) { setError("O fechamento precisa ser posterior à abertura."); return; }
    if (new Date(closesAt).getTime() <= Date.now()) { setError("O fechamento precisa ser uma data futura."); return; }
    if (questions.length < 10 || questions.length > 30) { setError("Adicione entre 10 e 30 questões."); return; }
    if (questions.some(item => item.type === "SUBJECTIVE")) { setError("O Contra o Tempo aceita somente questões objetivas ou de verdadeiro/falso."); return; }
    if (questions.some(item => !item.prompt.trim() || !item.topic.trim() || (item.type === "OBJECTIVE" && (item.options.length < 2 || item.options.some(option => !option.trim()) || item.correctOption < 0 || item.correctOption >= item.options.length)) || (item.type === "TRUE_FALSE" && item.correctBoolean === null))) { setError("Complete o enunciado e o assunto de cada questão; informe alternativas e marque o gabarito das questões objetivas e verdadeiro/falso."); return; }
    setSaving(true); setError("");
    try {
      const id = await saveActivity({ id: crypto.randomUUID(), teacherId: identity.id, title: title.trim(), description: description.trim(), classId, opensAt, closesAt, topic: topic.trim(), game: "CONTRA_O_TEMPO", status: "OPEN", createdAt: new Date().toISOString(), questions });
      toast.success(new Date(opensAt).getTime() > Date.now() ? "Atividade publicada e agendada" : "Atividade publicada");
      router.push(`/professor/atividades/${id}`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível salvar a atividade."); setSaving(false); }
  };
  return <div className="teacher-page teacher-form-page"><div className="teacher-breadcrumb"><Link href="/professor/atividades">Atividades</Link><Icon name="chevron" size={15}/><span>Nova atividade</span></div><div className="teacher-page-head"><div><span className="teacher-eyebrow">CRIAR ATIVIDADE</span><h1>Nova atividade</h1><p>Monte o Contra o Tempo com 10 a 30 questões objetivas ou de verdadeiro/falso.</p></div><button type="button" className="teacher-button teacher-button-secondary" onClick={() => setLibraryOpen(true)}><Icon name="classes" size={17}/> Abrir banco de questões</button></div>
    <form onSubmit={submit} className="teacher-form-stack"><section className="teacher-panel teacher-form-panel"><div className="teacher-section-head"><div><span className="teacher-eyebrow">PASSO 1</span><h2>Informações da atividade</h2></div></div><label>Título<input value={title} onChange={event => setTitle(event.target.value)} placeholder="Ex.: Desafio da tabuada" maxLength={120} required/></label><label>Descrição<textarea value={description} onChange={event => setDescription(event.target.value)} placeholder="Explique o objetivo e as orientações para os alunos" rows={3} maxLength={1000} required/></label><div className="teacher-field-row"><label>Turma<select value={classId} onChange={event => chooseClass(event.target.value)} required><option value="">Selecione a turma</option>{data.classes.map(item => <option key={item.id} value={item.id}>{item.name} · {item.gradeYear}º ano · {item.shift}</option>)}</select></label><label>Tema da atividade <small>(opcional)</small><input value={topic} onChange={event => setTopic(event.target.value)} placeholder="Ex.: álgebra, tabuada..." maxLength={80}/></label></div><div className="teacher-field-row"><label>Abertura<input type="datetime-local" value={opensAt} onChange={event => setOpensAt(event.target.value)} required/></label><label>Fechamento<input type="datetime-local" value={closesAt} onChange={event => setClosesAt(event.target.value)} required/></label></div><label>Minigame<select value="CONTRA_O_TEMPO" disabled><option value="CONTRA_O_TEMPO">Contra o Tempo</option></select></label></section>
      <section className="teacher-panel teacher-form-panel"><div className="teacher-section-head"><div><span className="teacher-eyebrow">PASSO 2</span><h2>Questões <span className="teacher-count">{questions.length}/30</span></h2><p>Crie do zero ou use uma questão global.{questions.length > 0 ? ` Tempo estimado: ${Math.floor(estimate / 60)}min ${estimate % 60}s.` : ""}</p></div><button type="button" className="teacher-button teacher-button-secondary" onClick={() => setLibraryOpen(true)}><Icon name="search" size={17}/> Buscar no banco</button></div><div className="teacher-question-stack">{questions.map((question, index) => <QuestionEditor key={question.id} question={question} number={index + 1} allowSubjective={false} onChange={next => updateQuestion(question.id, next)} onRemove={() => setQuestions(current => current.filter(item => item.id !== question.id))} onDuplicate={() => setQuestions(current => [...current.slice(0, index + 1), cloneQuestion(question, question.sourceGlobalId), ...current.slice(index + 1)])}/>)}{!questions.length && <div className="teacher-empty-questions"><Icon name="activities" size={27}/><strong>Comece pela primeira questão</strong><p>Você pode escrever uma pergunta ou escolher uma já publicada no banco global.</p></div>}</div><div className="teacher-add-question-actions"><button type="button" className="teacher-button teacher-button-secondary" disabled={questions.length >= 30} onClick={() => setQuestions(current => [...current, blankQuestion(data.classes.find(item => item.id === classId)?.gradeYear ?? 3)])}><Icon name="plus" size={17}/> Criar questão</button><button type="button" className="teacher-text-button" disabled={questions.length >= 30} onClick={() => setLibraryOpen(true)}>Escolher do banco global <Icon name="arrow" size={15}/></button></div></section>
      {error && <p className="teacher-form-error" role="alert">{error}</p>}<div className="teacher-form-footer"><Link href="/professor/atividades" className="teacher-button teacher-button-secondary">Cancelar</Link><button type="submit" className="teacher-button teacher-button-primary" disabled={saving}><Icon name="check" size={17}/> {saving ? "Publicando..." : "Salvar e publicar"}</button></div></form>
    <QuestionLibraryDrawer open={libraryOpen} onClose={() => setLibraryOpen(false)} questions={data.globals.filter(item => item.question.type !== "SUBJECTIVE")} onAdd={question => { if (questions.length >= 30) { toast.error("O limite é de 30 questões."); return; } setQuestions(current => [...current, question]); setLibraryOpen(false); toast.success("Questão adicionada. Você pode editá-la sem alterar o original."); }}/>
  </div>;
}
