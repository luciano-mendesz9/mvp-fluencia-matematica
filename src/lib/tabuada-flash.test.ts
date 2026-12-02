import test from "node:test";
import assert from "node:assert/strict";
import { distributeQuestions, evaluateExpression, generateFlashQuestions, orderForStudent, questionPrompt, scoreFlash, validateFlashAnswer, type FlashConfig, type FlashQuestion } from "./tabuada-flash";

const config: FlashConfig = { operations: ["+", "-", "*", "/"], tables: [2, 3, 7], levels: ["EASY", "MEDIUM", "HARD"], count: 30 };

test("distribui o resto ao nível mais difícil selecionado", () => {
  assert.deepEqual(distributeQuestions(10, ["HARD", "EASY", "MEDIUM"]), [{ level: "EASY", count: 3 }, { level: "MEDIUM", count: 3 }, { level: "HARD", count: 4 }]);
  assert.deepEqual(distributeQuestions(10, ["EASY", "HARD"]), [{ level: "EASY", count: 5 }, { level: "HARD", count: 5 }]);
});

test("gerador é puro e respeita termos, níveis, inteiros e unicidade", () => {
  const questions = generateFlashQuestions(config, "repetível");
  assert.deepEqual(questions, generateFlashQuestions(config, "repetível"));
  assert.equal(questions.length, 30);
  assert.deepEqual(questions.map(q => q.level).reduce<Record<string, number>>((acc, level) => ({ ...acc, [level]: (acc[level] ?? 0) + 1 }), {}), { EASY: 10, MEDIUM: 10, HARD: 10 });
  assert.equal(new Set(questions.map(q => JSON.stringify([q.terms, q.operations]))).size, 30);
  assert.deepEqual(new Set(questions.flatMap(q => q.tables)), new Set(config.tables));
  for (const q of questions) {
    assert.equal(q.terms.length, 2);
    assert.equal(q.operations.length, 1);
    assert.equal(evaluateExpression(q.terms, q.operations), q.result);
    assert.ok(Number.isInteger(q.result) && q.result >= 0);
    assert.ok(q.operations.every(op => config.operations.includes(op)));
    assert.ok(q.tables.length > 0);
  }
  assert.equal(evaluateExpression([7, 0], ["/"]), null);
  assert.equal(evaluateExpression([7, 2], ["/"]), null);
  assert.equal(evaluateExpression([2, 7], ["-"]), null);
  assert.equal(evaluateExpression([12, 6, 3], ["+", "/"]), 14);
});

test("questões novas usam uma conta curta e ampliam o intervalo só em seleção restrita", () => {
  const usual = generateFlashQuestions({ operations: ["*"], tables: [2, 3, 4, 5], levels: ["EASY", "MEDIUM", "HARD"], count: 10 }, "curtas");
  assert.ok(usual.every(q => q.terms.length === 2 && q.operations.length === 1));
  assert.ok(usual.filter(q => q.level === "EASY").every(q => q.terms[1] <= 8));
  const narrow = generateFlashQuestions({ operations: ["*"], tables: [2], levels: ["EASY", "MEDIUM", "HARD"], count: 30 }, "restrita");
  assert.equal(new Set(narrow.map(q => q.terms[1])).size, 30);
  const maxByLevel = ["EASY", "MEDIUM", "HARD"].map(level => Math.max(...narrow.filter(q => q.level === level).map(q => q.terms[1])));
  assert.ok(maxByLevel[0] < maxByLevel[1] && maxByLevel[1] < maxByLevel[2]);
});

test("mesmas questões e ordem estável por aluno dentro de cada nível", () => {
  const questions = generateFlashQuestions(config, "turma");
  const a = orderForStudent(questions, "aluno-a", "atividade");
  const b = orderForStudent(questions, "aluno-b", "atividade");
  assert.deepEqual(a, orderForStudent(questions, "aluno-a", "atividade"));
  assert.notDeepEqual(a.map(q => q.id), b.map(q => q.id));
  assert.deepEqual(new Set(a.map(q => q.id)), new Set(questions.map(q => q.id)));
  assert.deepEqual(a.map(q => q.level), questions.map(q => q.level));
});

test("modos são compatíveis e cada modo aceita a resposta correta", () => {
  const questions = generateFlashQuestions(config, "modos");
  assert.deepEqual(new Set(questions.map(q => q.mode)), new Set(["choices", "ruler", "keypad", "blocks"]));
  assert.ok(questions.every((q, index) => index < 2 || q.mode !== questions[index - 1].mode || q.mode !== questions[index - 2].mode));
  for (const q of questions) {
    const answer = q.format === "operand" ? q.terms[q.missingIndex!] : q.result;
    if (q.mode === "ruler") assert.ok(q.rulerValues.includes(answer));
    if (q.mode === "blocks") {
      assert.equal(q.format, "build");
      const used = new Set<number>();
      const indexes: number[] = [];
      const tokens = q.terms.flatMap((term, i) => i ? [{ kind: "op", value: { "+": "+", "-": "−", "*": "×", "/": "÷" }[q.operations[i - 1]] }, { kind: "number", value: String(term) }] : [{ kind: "number", value: String(term) }]);
      for (const token of tokens) { const index = q.tiles.findIndex((tile, i) => tile === token.value && !used.has(i)); assert.ok(index >= 0); used.add(index); indexes.push(index); }
      assert.equal(validateFlashAnswer(q, JSON.stringify(indexes)), true);
      assert.equal(validateFlashAnswer(q, JSON.stringify(indexes.slice(0, -1))), false);
    } else {
      assert.equal(validateFlashAnswer(q, String(answer)), true);
      if (q.mode === "choices") assert.equal(q.choices.length, 3);
      const wrong = q.mode === "choices" ? q.choices.find(value => value !== answer)! : q.mode === "ruler" ? q.rulerValues.find(value => value !== answer)! : -1;
      assert.equal(validateFlashAnswer(q, String(wrong)), false);
    }
  }
});

test("alternativas, régua e teclado rejeitam valores errados ou incompatíveis", () => {
  const base: FlashQuestion = { id: "q", level: "EASY", terms: [2, 4], operations: ["+"], result: 6, tables: [2], format: "result_right", mode: "choices", missingIndex: null, choices: [6, 5, 7], rulerValues: [], tiles: [] };
  assert.equal(validateFlashAnswer(base, "6"), true);
  assert.equal(validateFlashAnswer(base, "5"), false);
  assert.equal(validateFlashAnswer(base, "8"), false);
  const ruler = { ...base, mode: "ruler" as const, rulerValues: [0, 2, 4, 6, 8] };
  assert.equal(validateFlashAnswer(ruler, "6"), true);
  assert.equal(validateFlashAnswer(ruler, "4"), false);
  assert.equal(validateFlashAnswer(ruler, "5"), false);
  const keypad = { ...base, mode: "keypad" as const };
  assert.equal(validateFlashAnswer(keypad, "6"), true);
  assert.equal(validateFlashAnswer(keypad, "5"), false);
  assert.equal(validateFlashAnswer(keypad, "-6"), false);
});

test("enunciados posicionam a lacuna sem perder a igualdade", () => {
  const base: FlashQuestion = { id: "q", level: "EASY", terms: [60, 20], operations: ["/"], result: 3, tables: [3], format: "result_left", mode: "keypad", missingIndex: null, choices: [], rulerValues: [], tiles: [] };
  assert.equal(questionPrompt(base), "___ = 60 ÷ 20");
  assert.equal(questionPrompt({ ...base, format: "result_right" }), "60 ÷ 20 = ___");
  assert.equal(questionPrompt({ ...base, format: "operand", missingIndex: 1 }), "60 ÷ ___ = 3");
  assert.equal(questionPrompt({ ...base, format: "build", mode: "blocks" }), "3 = ___");
});

test("blocos aceitam soluções diferentes pelo cálculo", () => {
  const q: FlashQuestion = { id: "q", level: "MEDIUM", terms: [4, 4, 2], operations: ["+", "*"], result: 12, tables: [2, 4], format: "build", mode: "blocks", missingIndex: null, choices: [], rulerValues: [], tiles: ["4", "+", "2", "×", "6", "8"] };
  assert.equal(validateFlashAnswer(q, JSON.stringify([0, 1, 5])), true); // 4 + 8
  assert.equal(validateFlashAnswer(q, JSON.stringify([2, 3, 4])), true); // 2 × 6
  assert.equal(validateFlashAnswer(q, JSON.stringify([0, 1, 2])), false);
  assert.equal(validateFlashAnswer(q, JSON.stringify([0, 1, 0])), false);
});

test("pontuação confere respostas e rejeita tentativa extra", () => {
  const questions = generateFlashQuestions(config, "pontuação");
  const answers = questions.map(q => ({ questionId: q.id, value: q.mode === "blocks" ? "[]" : String(q.format === "operand" ? q.terms[q.missingIndex!] : q.result), elapsedMs: 500, attempts: 1 }));
  const score = scoreFlash(questions, answers);
  assert.ok(score.correctCount > 0);
  assert.equal(score.averageMs, 500);
  assert.throws(() => scoreFlash(questions, answers.map((a, i) => i ? a : { ...a, attempts: 2 })));
});
