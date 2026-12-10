import assert from "node:assert/strict";
import test from "node:test";
import { answerMs, equationFocusMs, expectedAnswer, gradeRound, leftWheel, roundTimes, spinMs, type Exercise } from "./math-roulette";
import { accuracy, aggregateRoulette, averageTime } from "./math-roulette-report";

test("a divisão apresenta dez dividendos válidos e a resposta inteira correta", () => {
  const round: Exercise = { operation: "DIVIDE", leftOperand: 63, rightOperand: 7 };
  assert.deepEqual(leftWheel(round), [7, 14, 21, 28, 35, 42, 49, 56, 63, 70]);
  assert.equal(expectedAnswer(round), 9);
});

test("tempo esgotado, resposta errada e zero válido são distintos", () => {
  const round: Exercise = { operation: "SUBTRACT", leftOperand: 4, rightOperand: 4 };
  assert.deepEqual(gradeRound(round, 0, answerMs), { outcome: "CORRECT", answer: 0, elapsedMs: answerMs });
  assert.equal(gradeRound(round, 2, 1500).outcome, "INCORRECT");
  assert.deepEqual(gradeRound(round, 0, answerMs + 1), { outcome: "TIMEOUT", answer: null, elapsedMs: answerMs });
  assert.equal(gradeRound(round, null, answerMs).outcome, "TIMEOUT");
});

test("diagnóstico usa fatores únicos, divisor e separa tempo esgotado", () => {
  const report = aggregateRoulette([
    { operation: "MULTIPLY", leftOperand: 4, rightOperand: 4, correct: 1, incorrect: 0, timeout: 2, totalMs: 1500 },
    { operation: "MULTIPLY", leftOperand: 4, rightOperand: 7, correct: 1, incorrect: 1, timeout: 0, totalMs: 4000 },
    { operation: "DIVIDE", leftOperand: 28, rightOperand: 7, correct: 1, incorrect: 0, timeout: 0, totalMs: 4500 },
  ]);
  assert.equal(report.tables[3].multiplication.correct, 2);
  assert.equal(report.tables[6].multiplication.correct, 1);
  assert.equal(report.tables[6].division.correct, 1);
  assert.equal(report.tables[3].division.correct, 0);
  assert.equal(accuracy(report.totals), .75);
  assert.equal(averageTime(report.totals), 2500);
});

test("o tempo de resposta começa depois do giro e da animação da operação", () => {
  const start = 1000;
  const timing = roundTimes(start);
  assert.equal(timing.revealAt - start, spinMs);
  assert.equal(timing.answerAt - timing.revealAt, equationFocusMs);
  assert.equal(timing.deadline - timing.answerAt, answerMs);
});
