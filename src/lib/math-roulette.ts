export const roulettePath = "/aluno/jogos/roleta-matematica";
export const rouletteApi = "/api/student/games/roleta-matematica";
export const rouletteReportPath = "/professor/roleta-matematica";
export const rouletteReportApi = "/api/teacher/roleta-matematica";
export const roundCount = 10;
export const spinMs = 6000;
export const equationFocusMs = 760;
export const answerMs = 10000;
export const wheelNumbers = Array.from({ length: 10 }, (_, index) => index + 1);
export const operations = {
  ADD: { symbol: "+", name: "Adição" },
  SUBTRACT: { symbol: "−", name: "Subtração" },
  MULTIPLY: { symbol: "×", name: "Multiplicação" },
  DIVIDE: { symbol: "÷", name: "Divisão" },
} as const;
export type Operation = keyof typeof operations;
export type Outcome = "CORRECT" | "INCORRECT" | "TIMEOUT";
export type Exercise = { operation: Operation; leftOperand: number; rightOperand: number };
export type Spin = Exercise & { position: number } & ReturnType<typeof roundTimes>;
export type RoundResult = Exercise & { position: number; outcome: Outcome; answer: number | null; elapsedMs: number };
export type MatchState = { id: string; serverNow: number; rounds: RoundResult[]; spin: Spin | null; complete: boolean };

export function roundTimes(startedAt: number) {
  const revealAt = startedAt + spinMs;
  const answerAt = revealAt + equationFocusMs;
  return { revealAt, answerAt, deadline: answerAt + answerMs };
}

export function expectedAnswer({ operation, leftOperand, rightOperand }: Exercise) {
  switch (operation) {
    case "ADD": return leftOperand + rightOperand;
    case "SUBTRACT": return leftOperand - rightOperand;
    case "MULTIPLY": return leftOperand * rightOperand;
    case "DIVIDE": return leftOperand / rightOperand;
  }
}

export function leftWheel(exercise?: Exercise | null) {
  return exercise?.operation === "DIVIDE" ? wheelNumbers.map(number => number * exercise.rightOperand) : wheelNumbers;
}

export function gradeRound(exercise: Exercise, answer: number | null, elapsedMs: number): Pick<RoundResult, "outcome" | "answer" | "elapsedMs"> {
  if (answer === null || elapsedMs > answerMs) return { outcome: "TIMEOUT", answer: null, elapsedMs: answerMs };
  return { outcome: answer === expectedAnswer(exercise) ? "CORRECT" : "INCORRECT", answer, elapsedMs };
}
