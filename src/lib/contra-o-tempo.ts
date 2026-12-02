export type GameQuestion = {
  id: string;
  type: "OBJECTIVE" | "TRUE_FALSE";
  prompt: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  options: string[];
  correctOption: number | null;
  correctBoolean: boolean | null;
};

export type GameAnswer = { questionId: string; value: string; elapsedMs: number };
export type FinishReason = "completed" | "timeout" | "quit";

const questionSeconds = { EASY: 8, MEDIUM: 12, HARD: 17 };
const questionXp = { EASY: 8, MEDIUM: 12, HARD: 18 };

export function estimatedSeconds(questions: GameQuestion[]) {
  const total = questions.reduce((sum, question) => {
    const readingLength = question.prompt.length + question.options.join(" ").length;
    return sum + questionSeconds[question.difficulty] + Math.ceil(readingLength / 45);
  }, 0);
  return Math.max(90, Math.min(900, total));
}

export function correctAnswer(question: GameQuestion, value: string) {
  if (question.type === "OBJECTIVE") return /^\d+$/.test(value) && Number(value) === question.correctOption;
  return (value === "true" || value === "false") && (value === "true") === question.correctBoolean;
}

export function scoreGame(questions: GameQuestion[], answers: GameAnswer[], finishedElapsedMs: number, reason: FinishReason) {
  if (questions.length < 10 || questions.length > 30 || answers.length > questions.length ||
    !Number.isInteger(finishedElapsedMs) || finishedElapsedMs < 0 ||
    !["completed", "timeout", "quit"].includes(reason)) throw new Error("Partida inválida.");
  const baseSeconds = estimatedSeconds(questions);
  let remainingMs = baseSeconds * 1000;
  let previousMs = 0;
  let correctCount = 0;
  let answerXp = 0;
  const results: { questionId: string; value: string; correct: boolean }[] = [];
  for (let index = 0; index < answers.length; index++) {
    const answer = answers[index];
    const question = questions[index];
    if (!answer || typeof answer !== "object" || answer.questionId !== question.id || !Number.isInteger(answer.elapsedMs) || answer.elapsedMs < previousMs ||
      answer.elapsedMs > baseSeconds * 1000 + questions.length * 1000 || typeof answer.value !== "string" || answer.value.length > 20) throw new Error("Sequência de respostas inválida.");
    if (question.type === "OBJECTIVE" && (!/^\d+$/.test(answer.value) || Number(answer.value) >= question.options.length)) throw new Error("Resposta objetiva inválida.");
    if (question.type === "TRUE_FALSE" && answer.value !== "true" && answer.value !== "false") throw new Error("Resposta de verdadeiro ou falso inválida.");
    remainingMs -= answer.elapsedMs - previousMs;
    if (remainingMs <= 0) throw new Error("Resposta enviada após o fim do tempo.");
    const correct = correctAnswer(question, answer.value);
    if (correct) {
      correctCount++;
      answerXp += questionXp[question.difficulty];
      remainingMs = Math.min(baseSeconds * 1000, remainingMs + 1000);
    } else remainingMs = Math.max(0, remainingMs - 2000);
    results.push({ questionId: question.id, value: answer.value, correct });
    previousMs = answer.elapsedMs;
    if (remainingMs === 0 && index < answers.length - 1) throw new Error("Partida continuou após o fim do tempo.");
  }
  if (finishedElapsedMs < previousMs || finishedElapsedMs > baseSeconds * 1000 + questions.length * 1000) throw new Error("Tempo final inválido.");
  remainingMs = Math.max(0, remainingMs - (finishedElapsedMs - previousMs));
  if (reason === "completed" && answers.length !== questions.length) throw new Error("Há questões sem resposta.");
  if (reason === "timeout" && remainingMs > 0) throw new Error("O tempo ainda não terminou.");
  if (reason === "quit" && answers.length === questions.length) throw new Error("Partida concluída deve ser enviada como concluída.");
  const timeBonusXp = reason === "completed" && remainingMs > 0 ? Math.round(answerXp * 0.2 * remainingMs / (baseSeconds * 1000)) : 0;
  return { baseSeconds, remainingMs, correctCount, answerXp, timeBonusXp, totalXp: answerXp + timeBonusXp, results, reason };
}
