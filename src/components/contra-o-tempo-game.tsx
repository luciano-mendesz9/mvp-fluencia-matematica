"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { correctAnswer, type FinishReason, type GameAnswer, type GameQuestion } from "@/lib/contra-o-tempo";
import { deleteGame, readGame, writeGame } from "@/lib/contra-o-tempo-storage";

type Packet = { id: string; title: string; description: string; studentId: string; questions: GameQuestion[]; baseSeconds: number; ticket: string; ticketExpiresAt: string };
type Progress = { clientAttemptId: string; phase: "ready" | "playing" | "pending"; startedAt: number | null; answers: GameAnswer[]; finishedElapsedMs?: number; reason?: FinishReason };
type Result = { baseSeconds: number; remainingMs: number; correctCount: number; answerXp: number; timeBonusXp: number; totalXp: number; reason: FinishReason };
const emptyProgress = (): Progress => ({ clientAttemptId: crypto.randomUUID(), phase: "ready", startedAt: null, answers: [] });
const formatTime = (milliseconds: number) => { const seconds = Math.ceil(milliseconds / 1000); return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`; };

function remainingAt(packet: Packet, progress: Progress, now: number) {
  if (progress.startedAt === null) return packet.baseSeconds * 1000;
  let remaining = packet.baseSeconds * 1000;
  let previous = 0;
  for (let index = 0; index < progress.answers.length; index++) {
    const answer = progress.answers[index];
    remaining -= answer.elapsedMs - previous;
    remaining = correctAnswer(packet.questions[index], answer.value) ? Math.min(packet.baseSeconds * 1000, remaining + 1000) : Math.max(0, remaining - 2000);
    previous = answer.elapsedMs;
  }
  const elapsed = progress.phase === "pending" ? progress.finishedElapsedMs ?? previous : Math.max(previous, now - progress.startedAt);
  return Math.max(0, remaining - (elapsed - previous));
}

export function ContraOTempoGame({ id, studentId }: { id: string; studentId: string }) {
  const [packet, setPacket] = useState<Packet | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [now, setNow] = useState(0);
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [muted, setMuted] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const tickRef = useRef(-1);
  const writeQueue = useRef<Promise<void>>(Promise.resolve());
  const progressKey = `${studentId}:${id}:progress`;
  const packetKey = `${studentId}:${id}:packet`;
  const saveProgress = useCallback((next: Progress) => {
    writeQueue.current = writeQueue.current.catch(() => undefined).then(() => writeGame(progressKey, next));
    void writeQueue.current.catch(() => setMessage("Não foi possível salvar a partida neste dispositivo."));
  }, [progressKey]);

  const playSound = useCallback((kind: "correct" | "incorrect" | "tick" | "finish") => {
    if (muted) return;
    try {
      const audio = audioRef.current ?? new AudioContext();
      audioRef.current = audio;
      if (audio.state === "suspended") void audio.resume();
      const tones = kind === "correct" ? [523, 659, 784] : kind === "incorrect" ? [220, 164] : kind === "finish" ? [523, 659, 784, 1046] : [880];
      tones.forEach((frequency, index) => {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = kind === "incorrect" ? "triangle" : "sine";
        oscillator.frequency.value = frequency;
        const start = audio.currentTime + index * (kind === "tick" ? 0 : 0.09);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(kind === "tick" ? 0.035 : 0.075, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(start); oscillator.stop(start + 0.17);
      });
    } catch { /* Áudio indisponível no dispositivo. */ }
  }, [muted]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw-contra-o-tempo.js").then(async () => {
      const registration = await navigator.serviceWorker.ready;
      const resources = performance.getEntriesByType("resource").map(entry => new URL(entry.name).pathname).filter(path => path.startsWith("/_next/static/"));
      registration.active?.postMessage({ type: "CACHE_GAME", urls: [location.pathname, ...resources, "/games/contra-o-tempo/relogio-mascote.png", "/games/contra-o-tempo/trofeu-estrela.png"] });
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    let live = true;
    let cached = false;
    (async () => {
      try {
        const [savedPacket, savedProgress] = await Promise.all([readGame<Packet>(packetKey), readGame<Progress>(progressKey)]);
        if (!live) return;
        if (savedPacket?.studentId === studentId) { cached = true; setPacket(savedPacket); setProgress(savedProgress ?? emptyProgress()); }
      } catch { /* O navegador pode bloquear armazenamento. */ }
      try {
        const response = await fetch(`/api/student/games/contra-o-tempo/${id}`, { credentials: "same-origin", cache: "no-store" });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Não foi possível carregar a atividade.");
        if (!live) return;
        if (payload.submitted) { setResult(payload.result); setPacket(null); setProgress(null); await Promise.all([deleteGame(packetKey), deleteGame(progressKey)]).catch(() => undefined); return; }
        if (payload.studentId !== studentId) throw new Error("Esta atividade pertence a outra conta.");
        setPacket(payload); setProgress(current => current ?? savedProgressOrNew());
        await writeGame(packetKey, payload);
      } catch (cause) {
        if (live && !cached) setMessage(cause instanceof Error ? cause.message : "Sem conexão. Abra uma atividade preparada neste dispositivo.");
      }
    })();
    return () => { live = false; };
    function savedProgressOrNew() { return emptyProgress(); }
  }, [id, studentId, packetKey, progressKey]);

  useEffect(() => () => { void audioRef.current?.close(); }, []);

  const finish = useCallback((current: Progress, reason: FinishReason, elapsedMs: number) => {
    const next: Progress = { ...current, phase: "pending", reason, finishedElapsedMs: elapsedMs };
    setProgress(next);
    saveProgress(next);
    if (reason === "completed") playSound("finish");
  }, [saveProgress, playSound]);

  useEffect(() => {
    if (!packet || !progress || progress.phase !== "playing" || progress.startedAt === null) return;
    const update = () => {
      const current = Date.now();
      setNow(current);
      const remaining = remainingAt(packet, progress, current);
      if (remaining <= 0) { finish(progress, "timeout", Math.min(packet.baseSeconds * 1000 + packet.questions.length * 1000, Math.max(0, current - progress.startedAt!))); return; }
      const seconds = Math.ceil(remaining / 1000);
      if (seconds <= 10 && seconds !== tickRef.current) { tickRef.current = seconds; playSound("tick"); }
    };
    const immediate = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 100);
    return () => { window.clearTimeout(immediate); window.clearInterval(timer); };
  }, [packet, progress, finish, playSound]);
  const remaining = packet && progress ? remainingAt(packet, progress, now) : 0;

  const sync = useCallback(async (force = false) => {
    if (!packet || !progress || progress.phase !== "pending" || syncing || (!navigator.onLine && !force)) return;
    setSyncing(true); setMessage("");
    try {
      await writeQueue.current;
      const response = await fetch(`/api/student/games/contra-o-tempo/${id}`, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ticket: packet.ticket,
        clientAttemptId: progress.clientAttemptId, answers: progress.answers, finishedElapsedMs: progress.finishedElapsedMs, reason: progress.reason }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Não foi possível enviar a partida.");
      setResult(payload.result); setProgress(null);
      await Promise.all([deleteGame(packetKey), deleteGame(progressKey)]).catch(() => undefined);
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : "Sem conexão. O resultado está salvo neste dispositivo."); }
    finally { setSyncing(false); }
  }, [packet, progress, syncing, id, packetKey, progressKey]);
  useEffect(() => { if (progress?.phase === "pending") { const timer = window.setTimeout(() => void sync(), 0); return () => window.clearTimeout(timer); } }, [progress?.phase, sync]);
  useEffect(() => { const online = () => void sync(); window.addEventListener("online", online); return () => window.removeEventListener("online", online); }, [sync]);

  function start() {
    if (!packet || !progress) return;
    if (new Date(packet.ticketExpiresAt).getTime() <= Date.now()) { setMessage("O prazo deste pacote terminou. Conecte-se para atualizar a atividade."); return; }
    const next: Progress = { ...progress, phase: "playing", startedAt: Date.now() };
    setProgress(next); setNow(Date.now()); setMessage("");
    saveProgress(next);
  }

  function choose(value: string) {
    if (!packet || !progress || progress.phase !== "playing" || progress.startedAt === null || feedback) return;
    const question = packet.questions[progress.answers.length];
    if (!question) return;
    const clickedAt = Date.now();
    if (remainingAt(packet, progress, clickedAt) <= 0) { finish(progress, "timeout", clickedAt - progress.startedAt); return; }
    const correct = correctAnswer(question, value);
    playSound(correct ? "correct" : "incorrect"); setFeedback(correct ? "correct" : "incorrect");
    const answers = [...progress.answers, { questionId: question.id, value, elapsedMs: clickedAt - progress.startedAt }];
    const next = { ...progress, answers };
    setProgress(next);
    if (answers.length < packet.questions.length) saveProgress(next);
    window.setTimeout(() => setFeedback(null), 650);
    if (answers.length === packet.questions.length) finish(next, "completed", clickedAt - progress.startedAt);
  }

  const phase = result ? "result" : progress?.phase ?? "loading";
  const shownIndex = progress ? Math.max(0, progress.answers.length - (feedback ? 1 : 0)) : 0;
  const question = packet && progress?.phase === "playing" ? packet.questions[shownIndex] : null;
  const percentage = packet ? Math.max(0, Math.min(100, 100 * remaining / (packet.baseSeconds * 1000))) : 0;
  const urgency = percentage <= 15 ? "danger" : percentage <= 35 ? "warning" : "safe";

  return <main className={`ct-game ct-${urgency}`}>
    <div className="ct-orb ct-orb-a"/><div className="ct-orb ct-orb-b"/>
    <header className="ct-header"><Link href="/aluno/atividades" className="ct-icon-button" aria-label="Voltar às atividades">←</Link><div className="ct-brand"><span>✦</span> CONTRA O TEMPO</div><button type="button" className="ct-icon-button" onClick={() => setMuted(value => !value)} aria-label={muted ? "Ativar som" : "Silenciar som"}>{muted ? "♪̸" : "♫"}</button></header>
    <div className="ct-content">
      {phase === "loading" && <div className="ct-panel ct-loading">Carregando missão...</div>}
      {phase === "ready" && packet && <section className="ct-intro ct-panel"><div className="ct-intro-art"><Image src="/games/contra-o-tempo/relogio-mascote.png" alt="Mascote de relógio animado" width={360} height={360} priority unoptimized/></div><div className="ct-intro-copy"><span className="ct-kicker">MISSÃO DE VELOCIDADE</span><h1>{packet.title}</h1><p>{packet.description}</p><div className="ct-rules"><span>◉ {packet.questions.length} questões</span><span>◷ {formatTime(packet.baseSeconds * 1000)} no relógio</span><span>✦ +1 s por acerto</span><span>−2 s por erro</span></div><p className="ct-small">O relógio continua correndo se você sair da tela. Seu progresso fica salvo neste dispositivo até o envio.</p><button type="button" className="ct-primary" onClick={start}>Começar desafio <span>→</span></button></div></section>}
      {phase === "playing" && packet && progress && <><div className="ct-hud"><div className="ct-hud-top"><span>QUESTÃO <strong>{Math.min(shownIndex + 1, packet.questions.length)}/{packet.questions.length}</strong></span><span className="ct-clock" aria-live="off">◷ {formatTime(remaining)}</span></div><div className="ct-time-track" role="progressbar" aria-label="Tempo restante" aria-valuenow={Math.ceil(remaining / 1000)} aria-valuemin={0} aria-valuemax={packet.baseSeconds}><div className="ct-time-fill" style={{ width: `${percentage}%` }}/></div><div className="ct-hud-bottom"><span>{packet.title}</span><span>{progress.answers.filter((answer, index) => correctAnswer(packet.questions[index], answer.value)).length} acertos</span></div></div>
        {question && <section className={`ct-question-panel ct-panel ${feedback ? `ct-feedback-${feedback}` : ""}`}><div className="ct-question-label"><span>DESAFIO {shownIndex + 1}</span><span>{question.difficulty === "EASY" ? "FÁCIL" : question.difficulty === "MEDIUM" ? "MÉDIO" : "DIFÍCIL"}</span></div><h1>{question.prompt}</h1><div className="ct-options">{(question.type === "TRUE_FALSE" ? ["Verdadeiro", "Falso"] : question.options).map((option, index) => <button type="button" key={`${question.id}-${index}`} className="ct-option" disabled={!!feedback} onClick={() => choose(question.type === "TRUE_FALSE" ? String(index === 0) : String(index))}><span className="ct-option-letter">{question.type === "TRUE_FALSE" ? (index === 0 ? "V" : "F") : String.fromCharCode(65 + index)}</span><span>{option}</span></button>)}</div><div className="ct-question-footer"><span>Escolha uma resposta para avançar</span>{feedback && <strong className={`ct-feedback-text ${feedback}`}>{feedback === "correct" ? "Acertou! +1 segundo ✦" : "Tente na próxima! −2 segundos"}</strong>}</div></section>}</>}
      {phase === "pending" && packet && progress && <section className="ct-outro ct-panel"><Image src="/games/contra-o-tempo/trofeu-estrela.png" alt="Troféu de estrela" width={240} height={240} unoptimized/><span className="ct-kicker">PARTIDA FINALIZADA</span><h1>{progress.reason === "completed" ? "Você venceu o relógio!" : "O desafio terminou!"}</h1><p>{progress.answers.length} de {packet.questions.length} questões respondidas.</p><div className="ct-pending">{syncing ? "Enviando resultado..." : "Resultado salvo neste dispositivo. Conecte-se para confirmar seu XP."}</div><button type="button" className="ct-primary" disabled={syncing} onClick={() => void sync(true)}>Tentar enviar agora</button></section>}
      {phase === "result" && result && <section className="ct-outro ct-panel"><Image src="/games/contra-o-tempo/trofeu-estrela.png" alt="Troféu de estrela" width={250} height={250} unoptimized/><span className="ct-kicker">RESULTADO CONFIRMADO</span><h1>{result.reason === "completed" ? "Missão concluída!" : "Boa jogada!"}</h1><div className="ct-result-grid"><div><strong>{result.correctCount}</strong><span>acertos</span></div><div><strong>{result.answerXp}</strong><span>XP das questões</span></div><div><strong>+{result.timeBonusXp}</strong><span>bônus de tempo</span></div></div><div className="ct-total">+{result.totalXp} XP</div><Link href="/aluno/atividades" className="ct-primary">Voltar às atividades →</Link></section>}
      {message && <p className="ct-message" role="alert">{message}</p>}
      {phase === "loading" && message && <Link href="/aluno/atividades" className="ct-primary">Voltar às atividades</Link>}
    </div>
  </main>;
}
