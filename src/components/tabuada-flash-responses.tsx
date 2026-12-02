"use client";

import type { FlashQuestion } from "@/lib/tabuada-flash";

export type FlashResponseProps = {
  question: FlashQuestion;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function FlashChoices({ question, value, onChange, disabled }: FlashResponseProps) {
  return <div className="flash-choices" aria-label="Escolha uma resposta">
    {question.choices.map(choice => <button type="button" key={choice} disabled={disabled} aria-pressed={value === String(choice)} className={value === String(choice) ? "is-selected" : ""} onClick={() => onChange(String(choice))}>{choice}</button>)}
  </div>;
}

export function FlashRuler({ question, value, onChange, disabled }: FlashResponseProps) {
  // Atividades antigas podem guardar uma reta com 21 pontos. Mostramos apenas
  // os cinco pontos ao redor da resposta para manter o controle legível.
  const answer = question.format === "operand" ? question.terms[question.missingIndex!] : question.result;
  const answerIndex = question.rulerValues.indexOf(answer);
  const start = Math.max(0, Math.min(answerIndex - 2, question.rulerValues.length - 5));
  const values = question.rulerValues.length > 5 ? question.rulerValues.slice(start, start + 5) : question.rulerValues;
  return <div className="flash-ruler" role="group" aria-label="Selecione a resposta na reta numérica">
    <div className="flash-ruler-line" aria-hidden="true" />
    {values.map(option => <button type="button" key={option} disabled={disabled} aria-pressed={value === String(option)} className={value === String(option) ? "is-selected" : ""} onClick={() => onChange(String(option))}><span>{option}</span><i aria-hidden="true" /></button>)}
  </div>;
}

export function FlashKeypad({ value, onChange, disabled }: FlashResponseProps) {
  return <div className="flash-keypad"><div className="flash-keypad-display" aria-live="polite" aria-label={`Sua resposta: ${value || "vazia"}`}>{value || <span>Toque nos números</span>}</div><div className="flash-keypad-grid">
    {["1", "2", "3", "4", "5", "6", "7", "8", "9", "Apagar", "0"].map(key => <button type="button" key={key} disabled={disabled} aria-label={key === "Apagar" ? "Apagar último número" : key} className={key === "Apagar" ? "flash-delete" : ""} onClick={() => onChange(key === "Apagar" ? value.slice(0, -1) : value.length < 4 ? value + key : value)}>{key === "Apagar" ? "⌫" : key}</button>)}
  </div></div>;
}

export function FlashBlocks({ question, value, onChange, disabled }: FlashResponseProps) {
  let selected: number[] = [];
  try { const parsed: unknown = JSON.parse(value); if (Array.isArray(parsed) && parsed.every(index => Number.isInteger(index))) selected = parsed; } catch { /* ainda sem seleção */ }
  return <div className="flash-blocks"><div className="flash-selected" aria-label="Expressão montada">
    {selected.length ? selected.map((index, position) => <button key={`${index}-${position}`} type="button" disabled={disabled} onClick={() => onChange(JSON.stringify(selected.slice(0, position)))} aria-label={`Retirar ${question.tiles[index]} e os blocos seguintes`}>{question.tiles[index]} <span aria-hidden="true">×</span></button>) : <span>Toque nos blocos para montar a conta</span>}
  </div><div className="flash-tiles" aria-label="Blocos disponíveis">{question.tiles.map((tile, index) => <button key={index} type="button" disabled={disabled || selected.includes(index) || (selected.length % 2 === 0 ? !/^\d+$/.test(tile) : /^\d+$/.test(tile))} onClick={() => onChange(JSON.stringify([...selected, index]))}>{tile}</button>)}</div></div>;
}

export const flashResponseComponents = { choices: FlashChoices, ruler: FlashRuler, keypad: FlashKeypad, blocks: FlashBlocks };
