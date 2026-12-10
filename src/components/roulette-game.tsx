"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { RouletteWheel } from "./roulette-wheel";
import { RouletteAnswer, RouletteCorrection } from "./roulette-answer";
import { rouletteSound, rouletteTick } from "@/lib/roulette-audio";
import { answerMs, expectedAnswer, leftWheel, operations, rouletteApi, roundCount, spinMs, wheelNumbers,
  type MatchState, type RoundResult } from "@/lib/math-roulette";

const directory = "/games/roleta-matematica/";
const timing = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
type Request = { id: string } & ({ action: "start" } | { action: "spin"; position: number } | { action: "answer"; position: number; answer: number | null });
type Clock = { offset: number; match: MatchState };
type Feedback = { round: RoundResult; position: number };

async function send(path: string, options?: RequestInit): Promise<Clock | null> {
  const response = await fetch(path, { cache: "no-store", ...options });
  if (response.status === 404 && options?.method === "GET") return null;
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Não foi possível comunicar com o jogo.");
  const match = result as MatchState;
  return { match, offset: match.serverNow - performance.now() };
}

export function RouletteGame({ studentId }: { studentId: string }) {
  const storageKey = `roleta-matematica:v1:${studentId}`;
  const [data, setData] = useState<Clock | null>(null);
  const [phase, setPhase] = useState<"waiting" | "spinning" | "focusing" | "answering">("waiting");
  const [seconds, setSeconds] = useState(10);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [muted, setMuted] = useState(false);
  const [finished, setFinished] = useState(false);
  const control = useRef<string | null>(null);
  const lock = useRef(false);
  const failed = useRef<Request | null>(null);
  const latestInput = useRef("");
  const audio = useRef<AudioContext | null>(null);
  const arena = useRef<HTMLElement>(null);
  const soundEnabled = useRef(true);
  const violetDisc = useRef<HTMLDivElement>(null);
  const mintDisc = useRef<HTMLDivElement>(null);
  const match = data?.match;
  const spin = match?.spin;
  const right = spin?.rightOperand ?? feedback?.round.rightOperand ?? null;
  const left = spin?.leftOperand ?? feedback?.round.leftOperand ?? null;
  const exercise = spin ?? feedback?.round;
  const results = match?.rounds ?? [];
  const showSummary = !!match?.complete && (!feedback || finished);
  const correct = results.filter(round => round.outcome === "CORRECT").length;

  const stopSound = useCallback(() => {
    const context = audio.current;
    audio.current = null;
    if (context) void context.close().catch(() => undefined);
  }, []);
  useEffect(() => {
    window.addEventListener("pagehide", stopSound);
    return () => { window.removeEventListener("pagehide", stopSound); stopSound(); };
  }, [stopSound]);

  useEffect(() => {
    const abort = new AbortController();
    async function restore() {
      const id = localStorage.getItem(storageKey);
      if (!id) return;
      const saved = await send(`${rouletteApi}?id=${encodeURIComponent(id)}`, { signal: abort.signal, method: "GET" });
      if (!abort.signal.aborted) setData(saved);
    }
    void restore().catch(() => undefined).finally(() => {
      if (!abort.signal.aborted) setRestoring(false);
    });
    return () => abort.abort();
  }, [storageKey]);

  const enableSound = useCallback((key?: number | "erase" | "confirm") => {
    if (!soundEnabled.current) return;
    try {
      const context = audio.current ??= new AudioContext();
      if (context.state === "running") {
        if (key !== undefined) rouletteSound(context, key);
      } else {
        void context.resume().then(() => {
          if (key !== undefined && audio.current === context && soundEnabled.current) rouletteSound(context, key);
        }).catch(() => undefined);
      }
    } catch { /* O áudio é opcional. */ }
  }, []);

  const play = useCallback(async (request: Request) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    failed.current = null;
    try {
      const next = await send(rouletteApi, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request),
        signal: AbortSignal.timeout(15000),
      });
      if (!next) return;
      const round = request.action === "answer" ? next.match.rounds.find(item => item.position === request.position) : null;
      if (request.action === "start" || request.action === "spin") {
        setFinished(false);
        setFeedback(null);
      }
      if (round) {
        setFeedback({ round, position: round.position });
        if (soundEnabled.current && audio.current) rouletteSound(audio.current, round.outcome);
      }
      if (request.action !== "answer" || round) {
        latestInput.current = "";
        setInput("");
      }
      try { localStorage.setItem(storageKey, next.match.id); } catch { /* A partida segue na aba atual. */ }
      control.current = null;
      setData(next);
    } catch (issue) {
      failed.current = request;
      setError(issue instanceof Error && issue.name !== "TimeoutError" ? issue.message : "A conexão demorou. Tente sincronizar novamente.");
    } finally { lock.current = false; setBusy(false); }
  }, [storageKey]);

  useEffect(() => {
    if (!spin || !data) return;
    const current = spin;
    const { offset, match: { id: matchId } } = data;
    let animation = 0;
    let lastSector = -1;
    let lastTick = 0;
    let lastSeconds = -1;
    let currentPhase: "spinning" | "focusing" | "answering" | null = null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leftIndex = leftWheel(spin).indexOf(spin.leftOperand);
    const rightIndex = spin.rightOperand - 1;
    const leftAngle = (reduce ? 1 : 6) * 360 + (360 - leftIndex * 36) % 360;
    const rightAngle = -((reduce ? 1 : 7) * 360 + rightIndex * 36);
    const id = `${matchId}:${spin.position}`;

    function frame(timestamp: number) {
      const now = timestamp + offset;
      const live = current;
      const progress = Math.max(0, Math.min(1, 1 - (live.revealAt - now) / spinMs));
      const eased = 1 - (1 - progress) ** 3;
      violetDisc.current?.style.setProperty("--wheel-angle", `${eased * leftAngle}deg`);
      mintDisc.current?.style.setProperty("--wheel-angle", `${eased * rightAngle}deg`);
      const nextPhase = progress < 1 ? "spinning" : now < live.answerAt ? "focusing" : "answering";
      if (nextPhase !== currentPhase) {
        currentPhase = nextPhase;
        setPhase(nextPhase);
        if (audio.current && soundEnabled.current) {
          if (nextPhase === "focusing") rouletteSound(audio.current, "focus");
          if (nextPhase === "answering" && now - live.answerAt < 250) rouletteSound(audio.current, "ready");
        }
      }
      if (nextPhase === "spinning") {
        const sector = Math.floor(eased * leftAngle / 36);
        if (sector !== lastSector && timestamp - lastTick > 42 && audio.current && soundEnabled.current) {
          lastSector = sector;
          lastTick = timestamp;
          rouletteTick(audio.current, 430 + Math.round((1 - progress) * 420));
        }
      } else if (nextPhase === "answering") {
        const remaining = Math.max(0, live.deadline - now);
        const amount = Math.ceil(remaining / 1000);
        if (amount !== lastSeconds) {
          lastSeconds = amount;
          setSeconds(amount);
        }
        if (remaining === 0 && control.current !== id && !lock.current && !failed.current) {
          control.current = id;
          void play({ id: matchId, action: "answer", position: live.position, answer: null });
          return;
        }
      }
      animation = requestAnimationFrame(frame);
    }

    animation = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animation);
  }, [data, spin, play]);

  const keyPress = useCallback((key: string) => {
    if (phase !== "answering" || !spin || !data || lock.current || failed.current) return;
    const now = performance.now() + data.offset;
    if (now < spin.answerAt || now >= spin.deadline) return;
    if (key === "✓") {
      if (latestInput.current) {
        enableSound("confirm");
        void play({ id: data.match.id, action: "answer", position: spin.position, answer: Number(latestInput.current) });
      }
      return;
    }
    enableSound(key === "⌫" || key === "Clear" ? "erase" : Number(key));
    latestInput.current = key === "⌫" ? latestInput.current.slice(0, -1)
      : key === "Clear" ? "" : (latestInput.current + key).slice(0, 3);
    setInput(latestInput.current);
  }, [phase, spin, data, play, enableSound]);

  useEffect(() => {
    if (phase !== "answering" || !spin) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || event.isComposing) return;
      const key = /^\d$/.test(event.key) ? event.key
        : event.key === "Backspace" ? "⌫" : event.key === "Delete" || event.key === "Escape" ? "Clear"
        : event.key === "Enter" && (!(event.target instanceof HTMLElement) || (!event.target.closest("button,a") || !!event.target.closest(".roulette-keypad button"))) ? "✓" : null;
      if (key) { event.preventDefault(); keyPress(key); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, spin, keyPress]);

  function start() {
    enableSound();
    void play({ action: "start", id: crypto.randomUUID() });
  }

  function roll() {
    if (!match) return;
    enableSound();
    setSeconds(answerMs / 1000);
    setPhase("spinning");
    void play({ id: match.id, position: results.length, action: "spin" });
  }

  function toggleSound() {
    soundEnabled.current = muted;
    setMuted(!muted);
    if (muted) enableSound();
    else stopSound();
  }

  const foreground = !!spin && (phase === "focusing" || phase === "answering");
  const correction = !showSummary && feedback?.round.outcome === "INCORRECT" ? feedback.round : null;
  const revealing = !!spin && !foreground;
  const title = showSummary ? "Partida concluída!" : "Roleta Matemática";
  const statusText = feedback?.round.outcome === "CORRECT" ? "Acertou!" : feedback?.round.outcome === "TIMEOUT" ? "O tempo acabou!" : "Quase lá!";
  return <main className="roulette-game">
    <header className="roulette-top">
      <Link href="/aluno/vitrine" className="roulette-back" onNavigate={stopSound}><Icon name="arrow" size={16}/> <span>Vitrine de jogos</span></Link>
      <span className="roulette-brand"><span aria-hidden="true">✦</span> Fluência Matemática</span>
      <button className="roulette-sound" type="button" onClick={toggleSound} aria-pressed={!muted}>{muted ? "♪ Som desligado" : "♫ Som ligado"}</button>
    </header>
    <div className="roulette-wrap">
      <div className="roulette-title">
        <span className="roulette-kicker"><Icon name="sparkles" size={16}/> ARCADE DAS OPERAÇÕES</span>
        <h1>{title}</h1>
        <p>{showSummary ? "Veja como você se saiu nas dez rodadas." : "Duas roletas. Quatro operações. Dez desafios!"}</p>
      </div>
      <div className="roulette-progress" aria-label={`${results.length} rodadas concluídas de ${roundCount}`}>
        <span><strong>{showSummary ? "10 de 10" : `Rodada ${Math.min(roundCount, feedback ? feedback.position + 1 : results.length + 1)} de ${roundCount}`}</strong></span>
        <div>{wheelNumbers.map(number => <i key={number} className={results[number - 1]?.outcome.toLowerCase() ?? (number === results.length + 1 ? "current" : "")}/>)}</div>
        <span className="roulette-score"><Icon name="sparkles" size={16}/> {correct} {correct === 1 ? "acerto" : "acertos"}</span>
      </div>
      {showSummary ? <Summary results={results} correct={correct} restart={start} busy={busy}/> : <>
        <section ref={arena} className="roulette-arena" aria-label="Roletas e operação">
          <div className="roulette-orbit one"/><div className="roulette-orbit two"/>
          {feedback && !correction && <RoundCelebration key={feedback.position} outcome={feedback.round.outcome}/>}
          <span className="roulette-deco one" aria-hidden="true">✦</span><span className="roulette-deco two" aria-hidden="true">✧</span>
          <span className="roulette-deco three" aria-hidden="true">+</span><span className="roulette-deco four" aria-hidden="true">×</span>
          <div className="roulette-wheel-zone">
            <RouletteWheel side="violet" numbers={leftWheel(exercise)} selected={revealing ? null : left} disc={violetDisc}/>
            <span className="roulette-operand" data-roulette-source>{!revealing && left !== null ? left : "?"}</span>
          </div>
          <div className="roulette-operation">
            <span className="roulette-operation-tag">OPERAÇÃO</span>
            <strong data-roulette-source>{exercise ? operations[exercise.operation].symbol : "?"}</strong>
            <small>{exercise ? operations[exercise.operation].name : "A cada giro"}</small>
          </div>
          <div className="roulette-wheel-zone">
            <RouletteWheel side="mint" numbers={wheelNumbers} selected={revealing ? null : right} disc={mintDisc}/>
            <span className="roulette-operand" data-roulette-source>{!revealing && right !== null ? right : "?"}</span>
          </div>
        </section>
        {foreground && data && <RouletteAnswer key={`${match?.id}:${spin.position}`} arena={arena} spin={spin}
          startAt={spin.answerAt - data.offset} ready={phase === "answering"} seconds={seconds}
          input={input} busy={busy} error={error} onKey={keyPress} onRetry={() => { if (failed.current) void play(failed.current); }}/>}
        {correction && <RouletteCorrection key={correction.position} round={correction} busy={busy} error={error} last={!!match?.complete}
          onContinue={() => {
            if (failed.current) void play(failed.current);
            else if (match?.complete) setFinished(true);
            else roll();
          }}/>}
        <section className="roulette-console" aria-label="Painel da rodada">
          {feedback ? <div className={`roulette-feedback ${feedback.round.outcome.toLowerCase()}`} role="status">
            <span className="roulette-feedback-symbol"><OutcomeIcon outcome={feedback.round.outcome} size={23}/></span>
            <div><strong>{statusText}</strong><p>{feedback.round.leftOperand} {operations[feedback.round.operation].symbol} {feedback.round.rightOperand} = {expectedAnswer(feedback.round)}{feedback.round.answer !== null && feedback.round.outcome !== "CORRECT" ? ` · Você respondeu ${feedback.round.answer}` : ""}</p></div>
            <button className="roulette-primary" type="button" disabled={busy} onClick={match?.complete ? () => setFinished(true) : roll}>{match?.complete ? "Ver resultado" : "Girar de novo"} <Icon name="arrow" size={18}/></button>
          </div> : <div className="roulette-ready">
            <div><strong>{revealing ? "As roletas estão girando…" : foreground ? "Rodada em andamento" : match ? "Tudo pronto para girar?" : "Pronto para o primeiro desafio?"}</strong>
              <p>{revealing || foreground ? "Observe a operação e prepare sua resposta." : "Você terá 10 segundos para responder assim que a operação aparecer."}</p></div>
            {!revealing && !foreground && <button className="roulette-primary" type="button" onClick={match ? roll : start} disabled={busy || restoring || !!error}>
              {restoring ? "Carregando…" : busy ? "Preparando…" : match ? "Girar roletas" : "Começar partida"} <Icon name="arrow" size={18}/></button>}
          </div>}
        </section>
      </>}
      {error && !foreground && !correction && <div className="roulette-error" role="alert"><span>{error}</span><button type="button" onClick={() => { if (failed.current) void play(failed.current); }}>Tentar novamente</button></div>}
      <div className="roulette-sprite" aria-hidden="true"><Image src={directory + "operador.webp"} alt="" width={185} height={185} unoptimized/></div>
    </div>
  </main>;
}

function OutcomeIcon({ outcome, size }: { outcome: RoundResult["outcome"]; size: number }) {
  return <Icon name={outcome === "CORRECT" ? "check" : outcome === "TIMEOUT" ? "clock" : "close"} size={size}/>;
}

const confettiPalette = ["#ffe275", "#87f8d9", "#fb82b0", "#cda8fe", "#f59460"];
function RoundCelebration({ outcome }: { outcome: RoundResult["outcome"] }) {
  return <div className={`roulette-celebration ${outcome.toLowerCase()}`} aria-hidden="true">
    <div className="roulette-celebration-ring"/>
    {outcome === "CORRECT" && <div className="roulette-confetti">
      {Array.from({ length: 18 }, (_, index) => {
        const radians = index * Math.PI / 9;
        const distance = 74 + index % 4 * 23;
        return <span key={index} style={{
          background: confettiPalette[index % confettiPalette.length],
          transform: `translate(${Math.cos(radians) * distance}px,${Math.sin(radians) * distance}px) rotate(${index * 63}deg)`,
          animationDelay: `${index % 3 * 25}ms`,
        }}/>;
      })}
    </div>}
    <span className="roulette-celebration-badge"><OutcomeIcon outcome={outcome} size={46}/></span>
  </div>;
}

function Summary({ results, correct, restart, busy }: { results: RoundResult[]; correct: number; restart: () => void; busy: boolean }) {
  const answered = results.filter(round => round.outcome !== "TIMEOUT");
  const incorrect = answered.length - correct;
  const average = answered.length ? timing.format(answered.reduce((sum, round) => sum + round.elapsedMs, 0) / answered.length / 1000) + " s" : "—";
  return <section className="roulette-summary">
    <div className="roulette-summary-intro">
      <Image src={directory + "estrela.webp"} alt="" width={155} height={155} unoptimized/>
      <div><h2>{correct} de {roundCount} acertos</h2><p>{incorrect} {incorrect === 1 ? "erro" : "erros"} · {results.length - answered.length} sem resposta · {average} de tempo médio</p></div>
      <button className="roulette-primary" type="button" onClick={restart} disabled={busy}>Jogar novamente <Icon name="arrow" size={18}/></button>
    </div>
    <ol>{results.map(round => <li key={round.position} className={round.outcome.toLowerCase()}>
      <span>{round.position + 1}.</span><strong>{round.leftOperand} {operations[round.operation].symbol} {round.rightOperand} = {expectedAnswer(round)}</strong>
      <span>{round.outcome === "TIMEOUT" ? "Tempo esgotado" : round.outcome === "CORRECT" ? "Acerto" : `Você respondeu ${round.answer}`}</span>
    </li>)}</ol>
  </section>;
}
