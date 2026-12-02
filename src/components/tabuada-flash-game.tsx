"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { flashResponseComponents } from "@/components/tabuada-flash-responses";
import { levelLabel, questionPrompt, symbol, validateFlashAnswer, type FlashAnswer, type FlashQuestion } from "@/lib/tabuada-flash";

type Package = { id: string; title: string; description: string; questions: FlashQuestion[]; submitted?: boolean; result?: Result };
type Result = { totalXp: number; correctCount: number; averageMs: number; questionCount: number };

const confetti = Array.from({ length: 32 }, (_, index) => {
  const angle = index * 2.39996;
  const distance = 115 + (index * 37) % 150;
  return {
    dx: Math.round(Math.cos(angle) * distance),
    dy: Math.round(Math.sin(angle) * distance * 0.8),
    color: ["#ffd35e", "#69d9ff", "#b99aff", "#64e8b9", "#ff87b8"][index % 5],
    delay: `${(index % 5) * 25}ms`,
    duration: `${1100 + (index % 7) * 85}ms`,
  };
});

function correctAnswer(question: FlashQuestion) {
  if (question.mode === "blocks") return question.terms.map((term, index) => `${index ? ` ${symbol[question.operations[index - 1]]} ` : ""}${term}`).join("");
  return String(question.format === "operand" ? question.terms[question.missingIndex!] : question.result);
}

function instruction(question: FlashQuestion) {
  if (question.mode === "ruler") return "Encontre a resposta na reta";
  if (question.mode === "blocks") return "Monte a conta com os blocos";
  if (question.mode === "keypad") return "Digite o número que falta";
  return "Escolha o número que falta";
}

export function TabuadaFlashGame({ id }: { id: string }) {
  const [game, setGame] = useState<Package | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [answers, setAnswers] = useState<FlashAnswer[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [sending, setSending] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const started = useRef(0);
  const attemptId = useRef("");
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/student/games/tabuada-flash/${id}`, { cache: "no-store" }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Não foi possível abrir o jogo.");
      if (active) { setGame(data); if (data.submitted) setResult(data.result); else { attemptId.current = crypto.randomUUID(); started.current = performance.now(); } }
    }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : "Não foi possível abrir o jogo."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  useEffect(() => () => { if (audio.current) void audio.current.close(); }, []);

  function playFeedback(correct: boolean) {
    if (!soundOn) return;
    try {
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      if (context.state === "suspended") void context.resume();
      const notes = correct ? [660, 880] : [330, 247];
      notes.forEach((frequency, offset) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = correct ? "sine" : "triangle";
        oscillator.frequency.value = frequency;
        const at = context.currentTime + offset * 0.12;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.11, at + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(at);
        oscillator.stop(at + 0.18);
      });
    } catch { /* o jogo continua se o navegador bloquear áudio */ }
  }

  async function send(allAnswers: FlashAnswer[]) {
    setSending(true); setError("");
    try {
      const response = await fetch(`/api/student/games/tabuada-flash/${id}`, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientAttemptId: attemptId.current, answers: allAnswers }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Não foi possível salvar as respostas.");
      setResult(data.result);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível salvar as respostas."); }
    finally { setSending(false); }
  }

  function verify() {
    if (!game || feedback !== null || !value) return;
    const question = game.questions[index];
    const correct = validateFlashAnswer(question, value);
    setAnswers(current => [...current, { questionId: question.id, value, elapsedMs: Math.max(0, Math.round(performance.now() - started.current)), attempts: 1 }]);
    setFeedback(correct);
    playFeedback(correct);
  }

  function advance() {
    if (!game || feedback === null || sending) return;
    if (index + 1 === game.questions.length) { void send(answers); return; }
    setIndex(current => current + 1);
    setValue("");
    setFeedback(null);
    started.current = performance.now();
  }

  if (loading) return <main className="flash-page"><div className="flash-card">Carregando Tabuada Flash...</div></main>;
  if (!game) return <main className="flash-page"><div className="flash-card"><p role="alert">{error}</p><Link href="/aluno/atividades">Voltar às atividades</Link></div></main>;
  if (result) return <main className="flash-page"><div className="flash-card flash-result"><Image src="/games/tabuada-flash/flash-mascot.png" alt="" width={150} height={150} className="flash-result-mascot"/><span className="flash-kicker">MISSÃO CONCLUÍDA</span><h1>Você brilhou!</h1><p>Acertou {result.correctCount} de {result.questionCount} questões.</p><strong>+{result.totalXp} XP</strong><p>Tempo médio por resposta: {(result.averageMs / 1000).toFixed(1).replace(".", ",")} s</p><Link className="flash-primary" href="/aluno/atividades">Voltar às atividades</Link></div></main>;
  if (answers.length === game.questions.length && feedback === null) return <main className="flash-page"><div className="flash-card flash-result"><h1>Salvando resultado</h1>{error && <p role="alert">{error}</p>}<button className="flash-primary" type="button" disabled={sending} onClick={() => void send(answers)}>{sending ? "Enviando..." : "Tentar enviar novamente"}</button></div></main>;
  const question = game.questions[index];
  const ResponseMode = flashResponseComponents[question.mode];
  let canVerify = value !== "";
  if (question.mode === "blocks") { try { const selected: unknown = JSON.parse(value); canVerify = Array.isArray(selected) && selected.length >= 3 && selected.length % 2 === 1; } catch { canVerify = false; } }
  let displayedValue = value;
  if (question.mode === "blocks") { try { const selected: unknown = JSON.parse(value); displayedValue = Array.isArray(selected) ? selected.map(index => question.tiles[index as number]).join(" ") : ""; } catch { displayedValue = ""; } }
  return <main className="flash-page">{feedback === true && <div className="flash-confetti" aria-hidden="true">{confetti.map((piece, pieceIndex) => <i key={`${question.id}-${pieceIndex}`} style={{ "--dx": `${piece.dx}px`, "--dy": `${piece.dy}px`, "--duration": piece.duration, "--delay": piece.delay, backgroundColor: piece.color } as CSSProperties}/>)}</div>}<div className="flash-wrap"><header className="flash-header"><Link href="/aluno/atividades" aria-label="Sair do jogo">✕</Link><div className="flash-progress" role="progressbar" aria-valuenow={index} aria-valuemin={0} aria-valuemax={game.questions.length} aria-label="Questões respondidas"><span style={{ width: `${index / game.questions.length * 100}%` }}/></div><span className="flash-count">{index + 1}/{game.questions.length}</span><button type="button" className="flash-sound" aria-label={soundOn ? "Desativar som" : "Ativar som"} aria-pressed={soundOn} onClick={() => setSoundOn(current => !current)}>{soundOn ? "♫" : "♩"}</button></header>
    <div className="flash-stage" key={question.id}><div className="flash-stage-top"><div><span className="flash-kicker">{levelLabel[question.level]} · Questão {index + 1}</span><h2>{instruction(question)}</h2></div><Image src="/games/tabuada-flash/flash-mascot.png" alt="" width={92} height={92} className="flash-mascot"/></div><div className="flash-equation" aria-label={questionPrompt(question)}>{questionPrompt(question).split("___").map((part, partIndex, all) => <span key={partIndex}>{part}{partIndex < all.length - 1 && <em className={displayedValue ? "has-value" : ""}>{displayedValue || "?"}</em>}</span>)}</div><div className="flash-answer-area"><ResponseMode question={question} value={value} onChange={setValue} disabled={feedback !== null}/></div></div>
    <div className="flash-action-area">{feedback !== null && <div className={`flash-feedback ${feedback ? "is-correct" : "is-wrong"}`} role="status" aria-live="assertive"><span className="flash-feedback-icon" aria-hidden="true">{feedback ? "✓" : "↗"}</span><div><strong>{feedback ? "Acertou! Muito bem!" : "Quase! Vamos aprender."}</strong><p>{feedback ? "Mais uma para manter o ritmo!" : `Resposta: ${correctAnswer(question)}`}</p></div></div>}<button type="button" className="flash-primary" disabled={feedback === null ? !canVerify : sending} onClick={feedback === null ? verify : advance}>{feedback === null ? "Verificar" : sending ? "Salvando..." : index + 1 === game.questions.length ? "Ver meu resultado" : "Continuar"}</button>{error && <p className="flash-error" role="alert">{error}</p>}</div>
  </div></main>;
}
