"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { Icon } from "@/components/icons";
import { answerMs, expectedAnswer, operations, type RoundResult, type Spin } from "@/lib/math-roulette";

const answerKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"];

export function RouletteAnswer({ arena, spin, startAt, ready, seconds, input, busy, error, onKey, onRetry }: {
  arena: RefObject<HTMLElement | null>;
  spin: Spin;
  startAt: number;
  ready: boolean;
  seconds: number;
  input: string;
  busy: boolean;
  error: string;
  onKey: (key: string) => void;
  onRetry: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    if (!panel.open) panel.showModal();
    heading.current?.focus({ preventScroll: true });

    const duration = startAt - performance.now();
    const sources = arena.current?.querySelectorAll<HTMLElement>("[data-roulette-source]");
    const tiles = panel.querySelectorAll<HTMLElement>("[data-roulette-tile]");
    const animations: Animation[] = [];

    if (duration > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tiles.forEach((tile, index) => {
        const from = sources?.[index]?.getBoundingClientRect();
        if (!from) return;
        const to = tile.getBoundingClientRect();
        const x = from.left + (from.width - to.width) / 2 - to.left;
        const y = from.top + (from.height - to.height) / 2 - to.top;
        const scale = Math.min(from.width / to.width, from.height / to.height);
        const delay = duration * [0, .1, .04][index];
        const tilt = [-22, 16, 22][index];
        const lift = index === 1 ? 20 : 35;
        animations.push(tile.animate([
          { transform: `translate(${x}px,${y}px) scale(${scale}) rotate(${tilt}deg)`, filter: "brightness(1.25)", opacity: .7, offset: 0, easing: "ease-out" },
          { transform: `translate(${x * .3}px,${y * .3 - lift}px) scale(.92) rotate(${tilt / -2}deg)`, filter: "brightness(1.5)", opacity: 1, offset: .5, easing: "ease-in-out" },
          { transform: "translate(0,1px) scale(1.13)", filter: "brightness(1.32)", opacity: 1, offset: .8, easing: "ease-out" },
          { transform: "none", filter: "brightness(1)", opacity: 1, offset: 1 },
        ], { duration: duration - delay, delay, fill: "backwards" }));
      });
    }

    return () => {
      animations.forEach(animation => animation.cancel());
      panel.close();
    };
  }, [arena, startAt]);

  const operation = operations[spin.operation];
  const disabled = !ready || busy || !!error || seconds === 0;
  return <dialog ref={dialog} className={`roulette-focus ${ready ? "is-ready" : "is-arriving"}`} aria-labelledby="roulette-focus-title" onCancel={event => event.preventDefault()}>
    <header className="roulette-focus-header">
      <div><span>RODADA {spin.position + 1}</span><h2 ref={heading} tabIndex={-1} id="roulette-focus-title">Resolva a operação</h2></div>
      <div className={`roulette-timer ${ready && seconds <= 3 ? "urgent" : ""}`} aria-label={ready ? `${seconds} segundos restantes` : "Cronômetro prestes a começar"}>
        <Icon name="clock" size={21}/><strong>{ready ? seconds : "10"}<small>s</small></strong>
      </div>
    </header>
    <span className="roulette-time-track" aria-hidden="true"><i style={{ width: `${(ready ? seconds : answerMs / 1000) / (answerMs / 1000) * 100}%` }}/></span>
    <div className="roulette-focus-body">
      <div className="roulette-answer">
        <div className="roulette-equation" role="group" aria-label={`${spin.leftOperand} ${operation.symbol} ${spin.rightOperand}`}>
          <span className="roulette-equation-tile number-left" data-roulette-tile>{spin.leftOperand}</span>
          <span className="roulette-equation-tile operator" data-roulette-tile>{operation.symbol}</span>
          <span className="roulette-equation-tile number-right" data-roulette-tile>{spin.rightOperand}</span>
        </div>
        <output aria-label="Sua resposta"><span key={input}>{input || "?"}</span></output>
      </div>
      <div className="roulette-keypad" role="group" aria-label="Teclado numérico">
        {answerKeys.map(key => <button type="button" key={key} disabled={disabled || (key === "✓" && !input)}
          className={key === "✓" ? "confirm" : key === "⌫" ? "erase" : undefined}
          aria-label={key === "✓" ? "Confirmar resposta" : key === "⌫" ? "Apagar dígito" : key} onClick={() => onKey(key)}>{key}</button>)}
      </div>
    </div>
    {error && <div className="roulette-error" role="alert"><span>{error}</span><button type="button" onClick={onRetry}>Tentar novamente</button></div>}
    <p className="roulette-focus-hint">{ready ? "Digite o resultado e confirme." : "Observe a operação."}</p>
  </dialog>;
}

export function RouletteCorrection({ round, busy, error, last, onContinue }: {
  round: RoundResult;
  busy: boolean;
  error: string;
  last: boolean;
  onContinue: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    panel.showModal();
    return () => panel.close();
  }, []);

  const operation = operations[round.operation].symbol;
  const result = expectedAnswer(round);
  return <dialog ref={dialog} className="roulette-focus roulette-correction" aria-labelledby="roulette-correction-title" onCancel={event => event.preventDefault()}>
    <header className="roulette-focus-header">
      <div><span>RODADA {round.position + 1}</span><h2 id="roulette-correction-title">Resposta correta</h2></div>
      <span className="roulette-correction-mark"><Icon name="check" size={26}/></span>
    </header>
    <p className="roulette-correction-equation">
      <span>{round.leftOperand} {operation} {round.rightOperand} =</span>
      <strong className="roulette-correction-result">{result}</strong>
    </p>
    <p className="roulette-correction-attempt">Sua resposta <strong>{round.answer}</strong></p>
    {error && <p className="roulette-error" role="alert">{error}</p>}
    <button className="roulette-primary" type="button" disabled={busy} onClick={onContinue}>
      {error ? "Tentar novamente" : last ? "Ver resultado" : "Girar de novo"} <Icon name="arrow" size={18}/>
    </button>
  </dialog>;
}
