import test from "node:test";
import assert from "node:assert/strict";
import { estimatedSeconds, scoreGame, type GameQuestion } from "./contra-o-tempo";

const questions: GameQuestion[] = Array.from({ length: 10 }, (_, index) => ({ id: `q${index}`, type: index % 2 ? "TRUE_FALSE" : "OBJECTIVE", prompt: "Quanto é 2 + 2?", difficulty: index < 4 ? "EASY" : index < 7 ? "MEDIUM" : "HARD", options: index % 2 ? [] : ["4", "5"], correctOption: index % 2 ? null : 0, correctBoolean: index % 2 ? true : null }));
const right = (index: number) => questions[index].type === "TRUE_FALSE" ? "true" : "0";

test("calcula XP por dificuldade e bônus somente ao concluir com tempo", () => {
  const answers = questions.map((question, index) => ({ questionId: question.id, value: right(index), elapsedMs: (index + 1) * 1000 }));
  const result = scoreGame(questions, answers, 10000, "completed");
  assert.equal(result.correctCount, 10);
  assert.equal(result.answerXp, 4 * 8 + 3 * 12 + 3 * 18);
  assert.ok(result.timeBonusXp > 0);
  assert.equal(result.totalXp, result.answerXp + result.timeBonusXp);
});

test("erro não tira XP e desconta dois segundos", () => {
  const result = scoreGame(questions, [{ questionId: "q0", value: "1", elapsedMs: 1000 }], 1000, "quit");
  assert.equal(result.totalXp, 0);
  assert.equal(result.remainingMs, estimatedSeconds(questions) * 1000 - 3000);
});

test("tempo esgotado concede apenas XP dos acertos já registrados", () => {
  const first = { questionId: "q0", value: "0", elapsedMs: 1000 };
  const result = scoreGame(questions, [first], (estimatedSeconds(questions) + 1) * 1000, "timeout");
  assert.equal(result.correctCount, 1);
  assert.equal(result.totalXp, 8);
  assert.equal(result.timeBonusXp, 0);
});

test("rejeita respostas fora de ordem e encerramento falso", () => {
  assert.throws(() => scoreGame(questions, [{ questionId: "q1", value: "true", elapsedMs: 1000 }], 1000, "quit"));
  assert.throws(() => scoreGame(questions, [], 1000, "completed"));
  assert.throws(() => scoreGame(questions, [{ questionId: "q0", value: "9", elapsedMs: 1000 }], 1000, "quit"));
});
