"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTeacher } from "@/lib/teacher-demo";
import { distributeQuestions, generateFlashQuestions, levelLabel, questionPrompt, symbol, type FlashConfig, type FlashLevel, type FlashOperation } from "@/lib/tabuada-flash";

const ops: FlashOperation[] = ["+", "-", "*", "/"];
const levels: FlashLevel[] = ["EASY", "MEDIUM", "HARD"];
const levelHelp: Record<FlashLevel, string> = { EASY: "Números menores para começar com confiança", MEDIUM: "Um pouco mais de prática", HARD: "Números maiores, ainda com uma conta só" };
const opHelp: Record<FlashOperation, string> = { "+": "Somar", "-": "Subtrair", "*": "Multiplicar", "/": "Dividir" };
const defaultConfig: FlashConfig = { operations: ["*", "/"], tables: [2, 3, 4, 5], levels: ["EASY", "MEDIUM"], count: 10 };

export default function NewFlashPage() {
  const { data, saveFlashActivity } = useTeacher();
  const router = useRouter();
  const from = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("from");
  const source = data.activities.find(item => item.id === from && item.game === "TABUADA_FLASH");
  const [title, setTitle] = useState(source ? `${source.title.slice(0, 105)} — nova versão` : "Tabuada Flash");
  const [description, setDescription] = useState(source?.description ?? "Resolva contas rápidas da tabuada de diferentes maneiras.");
  const [classId, setClassId] = useState(source?.classId ?? "");
  const [opensAt, setOpensAt] = useState("");
  const [closesAt, setClosesAt] = useState("");
  const [config, setConfig] = useState<FlashConfig>(source?.flashConfig ? { operations: source.flashConfig.operations, tables: source.flashConfig.tables, levels: source.flashConfig.levels, count: source.flashConfig.count } : defaultConfig);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const examples = useMemo(() => config.levels.map(level => {
    try { const q = generateFlashQuestions({ ...config, levels: [level], count: 10 }, `exemplo:${level}:${config.operations.join("")}:${config.tables.join(",")}`)[0]; return { level, text: questionPrompt(q) }; }
    catch { return { level, text: "Selecione ao menos uma operação e uma tabuada." }; }
  }), [config]);
  const distribution = config.levels.length && Number.isInteger(config.count) && config.count > 0 ? distributeQuestions(config.count, config.levels) : [];
  function toggleOp(op: FlashOperation) { setConfig(current => ({ ...current, operations: current.operations.includes(op) ? current.operations.filter(item => item !== op) : [...current.operations, op] })); }
  function toggleTable(table: number) { setConfig(current => ({ ...current, tables: current.tables.includes(table) ? current.tables.filter(item => item !== table) : [...current.tables, table] })); }
  function toggleLevel(level: FlashLevel) { setConfig(current => ({ ...current, levels: current.levels.includes(level) ? current.levels.filter(item => item !== level) : [...current.levels, level] })); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (!config.operations.length || !config.tables.length || !config.levels.length) { setError("Selecione pelo menos uma operação, uma tabuada e um nível."); return; }
    if (!Number.isInteger(config.count) || config.count < 10 || config.count > 30) { setError("Informe de 10 a 30 questões."); return; }
    if (!classId || !opensAt || !closesAt || new Date(opensAt) >= new Date(closesAt) || new Date(closesAt).getTime() <= Date.now()) { setError("Selecione turma e datas válidas, com fechamento no futuro."); return; }
    setSaving(true);
    try { const id = await saveFlashActivity({ title, description, classId, opensAt, closesAt, config }); router.push(`/professor/atividades/${id}`); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível gerar a atividade."); setSaving(false); }
  }
  return <div className="teacher-page teacher-form-page flash-teacher-page"><div className="teacher-breadcrumb"><Link href="/professor/atividades">Atividades</Link><span>›</span><span>Novo Tabuada Flash</span></div><div className="flash-teacher-hero"><div><span className="teacher-eyebrow">CRIAR ATIVIDADE</span><h1>Tabuada Flash</h1><p>Prepare uma rodada curta de contas claras e divertidas para sua turma.</p><div className="flash-hero-points"><span>✓ Uma operação por questão</span><span>✓ Resposta e correção imediatas</span><span>✓ Questões iguais para a turma</span></div></div><Image src="/games/tabuada-flash/flash-mascot.png" alt="" width={128} height={128}/></div>
    <form className="teacher-form-stack" onSubmit={submit}><section className="teacher-panel teacher-form-panel"><div className="flash-section-title"><span>1</span><div><h2>Para quem é a atividade?</h2><p>Defina a turma e o período em que o jogo estará disponível.</p></div></div><div className="teacher-field-row"><label>Título<input value={title} onChange={event => setTitle(event.target.value)} maxLength={120} required/></label><label>Turma<select value={classId} onChange={event => setClassId(event.target.value)} required><option value="">Selecione a turma</option>{data.classes.map(group => <option key={group.id} value={group.id}>{group.name} · {group.gradeYear}º ano</option>)}</select></label></div><label>Instrução para os alunos<textarea value={description} onChange={event => setDescription(event.target.value)} maxLength={1000} rows={2} required/></label><div className="teacher-field-row"><label>Abertura<input type="datetime-local" value={opensAt} onChange={event => setOpensAt(event.target.value)} required/></label><label>Fechamento<input type="datetime-local" value={closesAt} onChange={event => setClosesAt(event.target.value)} required/></label></div></section>
      <section className="teacher-panel teacher-form-panel"><div className="flash-section-title"><span>2</span><div><h2>O que a turma vai praticar?</h2><p>Escolha as operações e as tabuadas. Cada questão usa só dois números.</p></div></div><fieldset className="flash-fieldset"><legend>Operações</legend><div className="flash-operation-grid">{ops.map(op => <label className={config.operations.includes(op) ? "is-active" : ""} key={op}><input type="checkbox" checked={config.operations.includes(op)} onChange={() => toggleOp(op)}/><span className="flash-op-symbol">{symbol[op]}</span><span>{opHelp[op]}</span></label>)}</div></fieldset><fieldset className="flash-fieldset"><legend>Tabuadas</legend><div className="flash-table-grid">{Array.from({ length: 11 }, (_, i) => i + 2).map(table => <label className={config.tables.includes(table) ? "is-active" : ""} key={table}><input type="checkbox" checked={config.tables.includes(table)} onChange={() => toggleTable(table)}/>{table}</label>)}</div></fieldset></section>
      <section className="teacher-panel teacher-form-panel"><div className="flash-section-title"><span>3</span><div><h2>Qual o tamanho da rodada?</h2><p>Comece pelo básico ou misture níveis. A conta continua curta em todos eles.</p></div></div><div className="flash-level-grid">{levels.map(level => <label className={config.levels.includes(level) ? "is-active" : ""} key={level}><input type="checkbox" checked={config.levels.includes(level)} onChange={() => toggleLevel(level)}/><strong>{levelLabel[level]}</strong><small>{levelHelp[level]}</small></label>)}</div><div className="flash-count-field"><label>Quantidade de questões<input type="number" min={10} max={30} value={config.count} onChange={event => setConfig(current => ({ ...current, count: Number(event.target.value) }))} required/></label><p>De 10 a 30 questões. Os níveis selecionados dividem a rodada.</p></div></section>
      <section className="teacher-panel flash-preview-panel"><div className="flash-section-title"><span>4</span><div><h2>Confira antes de criar</h2><p>Exemplos do que os alunos verão. As questões serão geradas ao salvar.</p></div></div><div className="flash-example-grid">{examples.map(item => <div key={item.level}><strong>{levelLabel[item.level]}</strong><span>{item.text}</span></div>)}</div><div className="flash-distribution">{distribution.map(item => <span key={item.level}>{levelLabel[item.level]}: <strong>{item.count} questões</strong></span>)}</div><p className="teacher-form-hint">Depois de criar, você poderá fazer outra versão com novas escolhas.</p></section>
      {error && <p className="teacher-form-error" role="alert">{error}</p>}<div className="teacher-form-footer"><Link className="teacher-button teacher-button-secondary" href="/professor/atividades">Cancelar</Link><button type="submit" className="teacher-button teacher-button-primary" disabled={saving}>{saving ? "Criando atividade..." : "Criar atividade"}</button></div></form>
  </div>;
}
