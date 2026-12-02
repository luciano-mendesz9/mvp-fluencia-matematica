import "server-only";

import { Prisma, type ActivityQuestion, type GlobalQuestion, type QuestionDifficulty, type QuestionType, type User, type UserStatus } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { ApiError, body, headers, mutation, uuid } from "@/lib/coordination-server";
import { prisma } from "@/lib/prisma";

export { ApiError, body, headers, mutation, uuid };
export function teacherError(error: unknown) {
  if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status, headers });
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return Response.json({ error: "Já existe um registro com esses dados." }, { status: 409, headers });
  console.error("Teacher API error", error);
  return Response.json({ error: "Não foi possível concluir a operação." }, { status: 500, headers });
}
export async function teacher() {
  const user = await currentUser();
  if (!user) throw new ApiError(401, "Entre novamente para continuar.");
  if (user.role !== "TEACHER" || user.mustChangePassword || !user.schoolId) throw new ApiError(403, "Acesso não autorizado.");
  return user;
}
export async function assignedClass(actor: User, classId: string, requireActive = false) {
  if (!uuid(classId)) throw new ApiError(400, "Turma inválida.");
  const item = await prisma.schoolClass.findFirst({ where: { id: classId, schoolId: actor.schoolId!, deletedAt: null, ...(requireActive ? { status: "ACTIVE" } : {}), teachers: { some: { teacherId: actor.id } } }, select: { id: true, gradeYear: true } });
  if (!item) throw new ApiError(404, "Turma não encontrada ou não atribuída a você.");
  return item;
}
export async function ownActivity(actor: User, id: string) {
  if (!uuid(id)) throw new ApiError(400, "Atividade inválida.");
  const activity = await prisma.activity.findFirst({ where: { id, teacherId: actor.id, schoolId: actor.schoolId! }, select: { id: true, classId: true, status: true, archivedAt: true } });
  if (!activity) throw new ApiError(404, "Atividade não encontrada.");
  return activity;
}
export async function ownQuestion(actor: User, id: string) {
  if (!uuid(id)) throw new ApiError(400, "Questão inválida.");
  const question = await prisma.globalQuestion.findFirst({ where: { id, authorId: actor.id, schoolId: actor.schoolId!, deletedAt: null }, select: { id: true } });
  if (!question) throw new ApiError(404, "Questão não encontrada.");
  return question;
}
function string(value: unknown, label: string, max: number, optional = false) {
  if (optional && (value === null || value === undefined || value === "")) return "";
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) throw new ApiError(400, `${label} inválido.`);
  return value.trim();
}
export function studentFields(input: Record<string, unknown>) {
  const fullName = string(input.name, "Nome do aluno", 161);
  const parts = fullName.split(/\s+/);
  if (parts.length < 2) throw new ApiError(400, "Informe nome e sobrenome.");
  const firstName = parts.shift()!;
  const lastName = parts.join(" ");
  if (firstName.length > 80 || lastName.length > 80) throw new ApiError(400, "Nome ou sobrenome muito longo.");
  if (input.status !== "ACTIVE" && input.status !== "INACTIVE") throw new ApiError(400, "Situação inválida.");
  const status: UserStatus = input.status;
  return { firstName, lastName, status };
}
export type ParsedQuestion = ReturnType<typeof questionFields>;
export function questionFields(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new ApiError(400, "Questão inválida.");
  const q = input as Record<string, unknown>;
  if (q.type !== "OBJECTIVE" && q.type !== "SUBJECTIVE" && q.type !== "TRUE_FALSE") throw new ApiError(400, "Tipo de questão inválido.");
  if (q.difficulty !== "EASY" && q.difficulty !== "MEDIUM" && q.difficulty !== "HARD") throw new ApiError(400, "Dificuldade inválida.");
  const type: QuestionType = q.type;
  const difficulty: QuestionDifficulty = q.difficulty;
  if (!Number.isInteger(q.gradeYear) || (q.gradeYear as number) < 1 || (q.gradeYear as number) > 5) throw new ApiError(400, "Série inválida.");
  const prompt = string(q.prompt, "Enunciado", 1000);
  const topic = string(q.topic, "Assunto", 80);
  let options: string[] = [];
  let correctOption: number | null = null;
  let correctBoolean: boolean | null = null;
  let expectedAnswer: string | null = null;
  if (q.type === "OBJECTIVE") {
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6 || q.options.some(option => typeof option !== "string" || !option.trim() || option.trim().length > 500)) throw new ApiError(400, "Alternativas inválidas.");
    options = q.options.map(option => (option as string).trim());
    if (!Number.isInteger(q.correctOption) || (q.correctOption as number) < 0 || (q.correctOption as number) >= options.length) throw new ApiError(400, "Marque a alternativa correta.");
    correctOption = q.correctOption as number;
  } else if (q.type === "TRUE_FALSE") {
    if (typeof q.correctBoolean !== "boolean") throw new ApiError(400, "Marque verdadeiro ou falso como resposta correta.");
    correctBoolean = q.correctBoolean;
  } else {
    expectedAnswer = string(q.expectedAnswer, "Resposta esperada", 1000, true) || null;
  }
  return { type, prompt, topic, gradeYear: q.gradeYear as number, difficulty, options, correctOption, correctBoolean, expectedAnswer };
}
export function activityFields(input: Record<string, unknown>) {
  const title = string(input.title, "Título", 120);
  const description = string(input.description, "Descrição", 1000);
  const topic = string(input.topic, "Tema", 80, true) || null;
  if (!uuid(input.classId)) throw new ApiError(400, "Turma inválida.");
  if (input.game !== "CONTRA_O_TEMPO") throw new ApiError(400, "Minigame inválido.");
  const opensAt = typeof input.opensAt === "string" ? new Date(input.opensAt) : new Date(NaN);
  const closesAt = typeof input.closesAt === "string" ? new Date(input.closesAt) : new Date(NaN);
  if (!Number.isFinite(opensAt.getTime()) || !Number.isFinite(closesAt.getTime()) || opensAt >= closesAt) throw new ApiError(400, "Datas de abertura e fechamento inválidas.");
  if (closesAt.getTime() <= Date.now()) throw new ApiError(400, "O fechamento precisa ser uma data futura.");
  if (!Array.isArray(input.questions) || input.questions.length < 10 || input.questions.length > 30) throw new ApiError(400, "O Contra o Tempo precisa de 10 a 30 questões.");
  const questions = input.questions.map(raw => {
    const fields = questionFields(raw);
    if (fields.type === "SUBJECTIVE") throw new ApiError(400, "O Contra o Tempo aceita apenas questões objetivas ou de verdadeiro/falso.");
    const sourceGlobalId = raw && typeof raw === "object" && "sourceGlobalId" in raw ? (raw as { sourceGlobalId?: unknown }).sourceGlobalId : null;
    if (sourceGlobalId !== null && sourceGlobalId !== undefined && !uuid(sourceGlobalId)) throw new ApiError(400, "Origem da questão inválida.");
    return { ...fields, sourceGlobalId: sourceGlobalId || null };
  });
  return { title, description, topic, classId: input.classId, game: "CONTRA_O_TEMPO" as const, opensAt, closesAt, questions };
}
export function globalStatus(value: unknown) {
  if (value !== "DRAFT" && value !== "PUBLISHED") throw new ApiError(400, "Situação da questão inválida.");
  return value;
}
function options(value: Prisma.JsonValue): string[] { return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []; }
export function questionDto(item: ActivityQuestion | GlobalQuestion) {
  return { id: item.id, type: item.type, prompt: item.prompt, topic: item.topic, gradeYear: item.gradeYear, difficulty: item.difficulty, options: options(item.options), correctOption: item.correctOption ?? -1, correctBoolean: item.correctBoolean, expectedAnswer: item.expectedAnswer ?? "", ...("sourceGlobalId" in item ? { sourceGlobalId: item.sourceGlobalId ?? undefined, flashData: item.flashData } : {}) };
}
