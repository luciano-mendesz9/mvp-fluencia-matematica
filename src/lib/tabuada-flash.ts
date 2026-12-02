export type FlashOperation = "+" | "-" | "*" | "/";
export type FlashLevel = "EASY" | "MEDIUM" | "HARD";
export type FlashMode = "choices" | "ruler" | "keypad" | "blocks";
export type FlashFormat = "result_left" | "result_right" | "operand" | "build";
export type FlashConfig = { operations: FlashOperation[]; tables: number[]; levels: FlashLevel[]; count: number };
export type FlashQuestion = {
  id: string; level: FlashLevel; terms: number[]; operations: FlashOperation[]; result: number;
  tables: number[]; format: FlashFormat; mode: FlashMode; missingIndex: number | null;
  choices: number[]; rulerValues: number[]; tiles: string[];
};
export type FlashAnswer = { questionId: string; value: string; elapsedMs: number; attempts: number };

export const levelOrder: FlashLevel[] = ["EASY", "MEDIUM", "HARD"];
export const levelLabel: Record<FlashLevel, string> = { EASY: "Básico", MEDIUM: "Médio", HARD: "Avançado" };
export const operationLabel: Record<FlashOperation, string> = { "+": "Soma", "-": "Subtração", "*": "Multiplicação", "/": "Divisão" };
export const symbol: Record<FlashOperation, string> = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function hash(value: string) { let h = 2166136261; for (const char of value) { h ^= char.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function random(seed: string) { let state = hash(seed) || 1; return () => { state += 0x6d2b79f5; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function pick<T>(items: readonly T[], rng: () => number): T { return items[Math.floor(rng() * items.length)]; }
function shuffle<T>(items: readonly T[], rng: () => number): T[] { const result = [...items]; for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; } return result; }

export function validateConfig(value: FlashConfig): FlashConfig {
  const allowedOps = ["+", "-", "*", "/"];
  if (!value || !Array.isArray(value.operations) || !value.operations.length || value.operations.some(op => !allowedOps.includes(op)) || new Set(value.operations).size !== value.operations.length ||
    !Array.isArray(value.tables) || !value.tables.length || value.tables.some(t => !Number.isInteger(t) || t < 2 || t > 12) || new Set(value.tables).size !== value.tables.length ||
    !Array.isArray(value.levels) || !value.levels.length || value.levels.some(level => !levelOrder.includes(level)) || new Set(value.levels).size !== value.levels.length ||
    !Number.isInteger(value.count) || value.count < 10 || value.count > 30) throw new Error("Configuração do Tabuada Flash inválida.");
  return { operations: [...value.operations].sort(), tables: [...value.tables].sort((a, b) => a - b), levels: levelOrder.filter(level => value.levels.includes(level)), count: value.count };
}

export function distributeQuestions(count: number, levels: readonly FlashLevel[]) {
  if (!Number.isInteger(count) || count < 1 || !levels.length || levels.some(level => !levelOrder.includes(level)) || new Set(levels).size !== levels.length) throw new Error("Distribuição inválida.");
  const sorted = levelOrder.filter(level => levels.includes(level));
  const base = Math.floor(count / sorted.length);
  return sorted.map((level, index) => ({ level, count: base + (index === sorted.length - 1 ? count % sorted.length : 0) }));
}

/** Avalia com precedência e rejeita divisões não exatas e qualquer etapa negativa. */
export function evaluateExpression(terms: readonly number[], operations: readonly FlashOperation[]): number | null {
  if (terms.length < 2 || operations.length !== terms.length - 1 || terms.some(n => !Number.isSafeInteger(n) || n < 0)) return null;
  let total = 0; let sign = 1; let group = terms[0];
  for (let i = 0; i < operations.length; i++) {
    const next = terms[i + 1];
    if (operations[i] === "*") group *= next;
    else if (operations[i] === "/") { if (next === 0 || group % next !== 0) return null; group /= next; }
    else if (operations[i] === "+" || operations[i] === "-") {
      total += sign * group;
      if (!Number.isSafeInteger(total) || total < 0) return null;
      sign = operations[i] === "+" ? 1 : -1; group = next;
    } else return null;
    if (!Number.isSafeInteger(group) || group < 0) return null;
  }
  total += sign * group;
  return Number.isSafeInteger(total) && total >= 0 ? total : null;
}

function expression(terms: readonly number[], operations: readonly FlashOperation[]) { return terms.map((term, i) => `${i ? ` ${symbol[operations[i - 1]]} ` : ""}${term}`).join(""); }
export function questionPrompt(question: FlashQuestion) {
  const terms = question.terms.map((term, i) => question.format === "operand" && question.missingIndex === i ? "___" : String(term));
  const right = terms.map((term, i) => `${i ? ` ${symbol[question.operations[i - 1]]} ` : ""}${term}`).join("");
  if (question.format === "result_left") return `___ = ${right}`;
  if (question.format === "build") return `${question.result} = ___`;
  return `${right} = ${question.format === "operand" ? question.result : "___"}`;
}

function candidate(level: FlashLevel, config: FlashConfig, anchor: number, partnerMax: number, rng: () => number) {
  // Uma operação por questão; o limite é ampliado só se a seleção não fornecer
  // contas distintas suficientes para a quantidade solicitada.
  const partner = 2 + Math.floor(rng() * (partnerMax - 1));
  const operation = pick(config.operations, rng);
  const terms: number[] = operation === "+" ? [anchor, partner]
    : operation === "-" ? [anchor + partner, anchor]
    : operation === "*" ? [anchor, partner]
    : rng() < 0.5 ? [anchor * partner, anchor] : [anchor * partner, partner];
  return { level, terms, operations: [operation], result: evaluateExpression(terms, [operation])!, tables: [anchor] };
}

function rulerValues(answer: number) {
  return answer <= 20 ? Array.from({ length: 5 }, (_, i) => Math.max(0, answer - 2) + i) : [];
}

function buildTiles(terms: number[], operations: FlashOperation[], rng: () => number) {
  const base = [...terms.map(String), ...operations.map(op => symbol[op])];
  const extras = [String(Math.max(2, terms[0] + 1)), String(Math.max(2, terms.at(-1)! + 2)), ...["+", "−", "×", "÷"].filter(op => !base.includes(op)).slice(0, 2)];
  return shuffle([...base, ...extras], rng);
}

function numericCorrect(question: Pick<FlashQuestion, "terms" | "operations" | "result" | "format" | "missingIndex">, value: number) {
  if (!Number.isSafeInteger(value) || value < 0) return false;
  if (question.format !== "operand") return value === question.result;
  if (question.missingIndex === null) return false;
  const terms = [...question.terms]; terms[question.missingIndex] = value;
  return evaluateExpression(terms, question.operations) === question.result;
}

function makeChoices(question: FlashQuestion, rng: () => number) {
  const answer = question.format === "operand" ? question.terms[question.missingIndex!] : question.result;
  const pool = shuffle([answer - 2, answer - 1, answer + 1, answer + 2, answer + 5, ...question.terms, Math.max(0, answer * 2)], rng);
  const wrong: number[] = [];
  for (const item of pool) if (item >= 0 && !numericCorrect(question, item) && !wrong.includes(item) && wrong.length < 2) wrong.push(item);
  for (let item = 0; wrong.length < 2; item++) if (!numericCorrect(question, item) && !wrong.includes(item)) wrong.push(item);
  return shuffle([answer, ...wrong], rng);
}

function choosePresentation(question: Omit<FlashQuestion, "format" | "mode" | "missingIndex" | "choices" | "rulerValues" | "tiles">, previous: FlashMode[], rng: () => number): FlashQuestion {
  const formats: FlashFormat[] = ["result_left", "result_right", "operand", "build"];
  const recent = previous.slice(-2);
  let format = pick(formats, rng);
  if (format === "build" && recent.length === 2 && recent.every(old => old === "blocks")) format = pick(["result_left", "result_right", "operand"] as const, rng);
  let missingIndex = format === "operand" ? Math.floor(rng() * question.terms.length) : null;
  const answer = format === "operand" ? question.terms[missingIndex!] : question.result;
  const possible: FlashMode[] = format === "build" ? ["blocks"] : ["choices", "keypad", ...(rulerValues(answer).length ? ["ruler" as const] : [])];
  let choices = possible.filter(mode => !(recent.length === 2 && recent.every(old => old === mode)));
  if (!choices.length) choices = possible;
  let mode = pick(choices, rng);
  // Blocos são mais frequentes no médio/avançado, mas a sequência continua variada.
  if (format !== "build" && question.level !== "EASY" && recent.length && recent.at(-1) !== "blocks" && rng() < 0.22) { format = "build"; missingIndex = null; mode = "blocks"; }
  const result: FlashQuestion = { ...question, format, mode, missingIndex, choices: [], rulerValues: [], tiles: [] };
  if (mode === "choices") result.choices = makeChoices(result, rng);
  if (mode === "ruler") result.rulerValues = rulerValues(format === "operand" ? result.terms[missingIndex!] : result.result);
  if (mode === "blocks") result.tiles = buildTiles(result.terms, result.operations, rng);
  return result;
}

/** Mesma entrada e seed produzem exatamente as mesmas questões, sem ler relógio ou estado global. */
export function generateFlashQuestions(input: FlashConfig, seed?: string): FlashQuestion[] {
  const config = validateConfig(input);
  const rng = random(seed ?? JSON.stringify(config));
  const questions: FlashQuestion[] = []; const seen = new Set<string>();
  for (const { level, count } of distributeQuestions(config.count, config.levels)) {
    let attempts = 0;
    let partnerMax = { EASY: 8, MEDIUM: 12, HARD: 20 }[level];
    while (questions.filter(q => q.level === level).length < count) {
      if (++attempts > 20000) throw new Error("Não foi possível gerar questões distintas. Selecione mais operações ou tabuadas.");
      if (attempts % 100 === 0) partnerMax++;
      const raw = candidate(level, config, config.tables[questions.length % config.tables.length], partnerMax, rng);
      if (!raw) continue;
      const key = expression(raw.terms, raw.operations);
      if (seen.has(key)) continue;
      seen.add(key);
      questions.push(choosePresentation({ ...raw, id: `flash-${questions.length + 1}` }, questions.map(q => q.mode), rng));
    }
  }
  return questions;
}

export function orderForStudent<T extends { id: string; level: FlashLevel }>(questions: readonly T[], studentId: string, activityId: string): T[] {
  return levelOrder.flatMap(level => shuffle(questions.filter(q => q.level === level), random(`${activityId}:${studentId}:${level}`)));
}

function blocksCorrect(question: FlashQuestion, value: string) {
  let selected: unknown;
  try { selected = JSON.parse(value); } catch { return false; }
  if (!Array.isArray(selected) || selected.length < 1 || selected.length % 2 === 0 || selected.length > question.tiles.length || selected.some(i => !Number.isInteger(i) || i < 0 || i >= question.tiles.length) || new Set(selected).size !== selected.length) return false;
  const tokens = selected.map(i => question.tiles[i as number]);
  const terms: number[] = []; const operations: FlashOperation[] = [];
  const reverse: Record<string, FlashOperation> = { "+": "+", "−": "-", "×": "*", "÷": "/" };
  for (let i = 0; i < tokens.length; i++) {
    if (i % 2 === 0) { if (!/^\d+$/.test(tokens[i])) return false; terms.push(Number(tokens[i])); }
    else { if (!(tokens[i] in reverse)) return false; operations.push(reverse[tokens[i]]); }
  }
  return (terms.length === 1 ? terms[0] : evaluateExpression(terms, operations)) === question.result;
}

export function validateFlashAnswer(question: FlashQuestion, value: string): boolean {
  if (typeof value !== "string" || value.length > 150) return false;
  if (question.mode === "blocks") return question.format === "build" && blocksCorrect(question, value);
  if (!/^\d+$/.test(value)) return false;
  const answer = Number(value);
  if (question.mode === "choices" && !question.choices.includes(answer)) return false;
  if (question.mode === "ruler" && !question.rulerValues.includes(answer)) return false;
  return numericCorrect(question, answer);
}

export function scoreFlash(questions: FlashQuestion[], answers: FlashAnswer[]) {
  if (answers.length !== questions.length || new Set(answers.map(a => a.questionId)).size !== answers.length) throw new Error("Respostas incompletas ou repetidas.");
  const byId = new Map(questions.map(q => [q.id, q]));
  const results = answers.map(answer => {
    const question = byId.get(answer.questionId);
    if (!question || typeof answer.value !== "string" || answer.value.length > 150 || !Number.isInteger(answer.elapsedMs) || answer.elapsedMs < 0 || answer.elapsedMs > 60 * 60 * 1000 || answer.attempts !== 1) throw new Error("Resposta inválida.");
    return { ...answer, correct: validateFlashAnswer(question, answer.value), level: question.level };
  });
  const correctCount = results.filter(r => r.correct).length;
  const totalXp = results.reduce((sum, r) => sum + (r.correct ? { EASY: 8, MEDIUM: 12, HARD: 18 }[r.level] : 0), 0);
  return { results, correctCount, totalXp, averageMs: Math.round(results.reduce((sum, r) => sum + r.elapsedMs, 0) / results.length) };
}
