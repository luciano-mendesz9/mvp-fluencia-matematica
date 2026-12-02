export type GradingResult = "correct" | "incorrect" | "pending" | "unanswered";
export function normalizeAnswer(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}
export function evaluateAnswer(
  question: { type: "OBJECTIVE" | "SUBJECTIVE" | "TRUE_FALSE"; correctOption: number | null; correctBoolean: boolean | null; expectedAnswer: string | null },
  answer?: { value: string; manualGrade?: boolean | null; isCorrect?: boolean | null },
): GradingResult {
  if (!answer || !answer.value.trim()) return "unanswered";
  if (answer.isCorrect !== null && answer.isCorrect !== undefined) return answer.isCorrect ? "correct" : "incorrect";
  if (question.type === "OBJECTIVE") return Number.isInteger(Number(answer.value)) && Number(answer.value) === question.correctOption ? "correct" : "incorrect";
  if (question.type === "TRUE_FALSE") return (answer.value === "true" || answer.value === "false") && (answer.value === "true") === question.correctBoolean ? "correct" : "incorrect";
  if (answer.manualGrade !== null && answer.manualGrade !== undefined) return answer.manualGrade ? "correct" : "incorrect";
  return question.expectedAnswer?.trim() && normalizeAnswer(answer.value) === normalizeAnswer(question.expectedAnswer) ? "correct" : "pending";
}
