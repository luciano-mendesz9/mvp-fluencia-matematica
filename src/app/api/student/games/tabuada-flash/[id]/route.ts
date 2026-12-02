import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { activityState } from "@/lib/student-data";
import { ApiError, body, mutation, uuid } from "@/lib/coordination-server";
import { orderForStudent, scoreFlash, type FlashAnswer, type FlashQuestion } from "@/lib/tabuada-flash";

type Context = { params: Promise<{ id: string }> };
const headers = { "Cache-Control": "private, no-store" };

async function load(id: string) {
  const user = await currentUser();
  if (!user) throw new ApiError(401, "Entre novamente para continuar.");
  if (user.role !== "STUDENT" || user.mustChangePassword || !user.schoolId || !user.classId) throw new ApiError(403, "Acesso não autorizado.");
  if (!uuid(id)) throw new ApiError(400, "Atividade inválida.");
  const activity = await prisma.activity.findFirst({ where: { id, schoolId: user.schoolId, classId: user.classId, game: "TABUADA_FLASH", status: { not: "DRAFT" }, class: { status: "ACTIVE", deletedAt: null } },
    include: { questions: { orderBy: { position: "asc" } }, submissions: { where: { studentId: user.id }, select: { id: true, clientAttemptId: true, gameResult: true } } } });
  if (!activity) throw new ApiError(404, "Atividade não encontrada.");
  const questions = activity.questions.map(item => {
    const raw = item.flashData;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new ApiError(409, "Questões indisponíveis.");
    return { ...raw, id: item.id } as FlashQuestion;
  });
  if (questions.length < 10 || questions.length > 30) throw new ApiError(409, "Questões indisponíveis.");
  return { user, activity, questions: orderForStudent(questions, user.id, id) };
}

function fail(error: unknown) {
  if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status, headers });
  if (error instanceof Error && /Resposta|Respostas/.test(error.message)) return Response.json({ error: error.message }, { status: 400, headers });
  console.error("Tabuada Flash API error", error);
  return Response.json({ error: "Não foi possível concluir o Tabuada Flash." }, { status: 500, headers });
}

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const { activity, questions } = await load(id);
    if (activity.submissions.length) return Response.json({ submitted: true, result: activity.submissions[0].gameResult }, { headers });
    if (activity.archivedAt || activityState(activity) !== "Aberta") throw new ApiError(409, "A atividade não está aberta.");
    return Response.json({ id, title: activity.title, description: activity.description, questions }, { headers });
  } catch (error) { return fail(error); }
}

export async function POST(request: Request, context: Context) {
  try {
    mutation(request);
    const { id } = await context.params;
    const { user, activity, questions } = await load(id);
    const input = await body(request);
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new ApiError(400, "Dados inválidos.");
    if (!uuid(input.clientAttemptId)) throw new ApiError(400, "Tentativa inválida.");
    const existing = activity.submissions[0];
    if (existing) {
      if (existing.clientAttemptId !== input.clientAttemptId) throw new ApiError(409, "Esta atividade já foi respondida.");
      return Response.json({ submitted: true, result: existing.gameResult }, { headers });
    }
    if (activity.archivedAt || activityState(activity) !== "Aberta") throw new ApiError(409, "A atividade não está aberta.");
    if (!Array.isArray(input.answers) || input.answers.length !== questions.length) throw new ApiError(400, "Respostas incompletas.");
    const answers = input.answers as FlashAnswer[];
    if (answers.some((answer, index) => !answer || answer.questionId !== questions[index].id)) throw new ApiError(400, "A ordem das respostas é inválida.");
    const score = scoreFlash(questions, answers);
    const saved = await prisma.$transaction(async tx => {
      const submission = await tx.activitySubmission.create({ data: { activityId: id, studentId: user.id, clientAttemptId: input.clientAttemptId as string,
        gameResult: { totalXp: score.totalXp, correctCount: score.correctCount, averageMs: score.averageMs, questionCount: questions.length },
        answers: { create: score.results.map(result => { const question = questions.find(item => item.id === result.questionId)!; return { questionId: result.questionId, value: result.value, elapsedMs: result.elapsedMs, attempts: result.attempts, responseMode: question.mode, promptFormat: question.format, isCorrect: result.correct }; }) } }, select: { id: true, gameResult: true } });
      if (score.totalXp > 0) await tx.xpEvent.create({ data: { studentId: user.id, classId: activity.classId, activityId: id, sourceKey: `tabuada-flash:${id}:${user.id}`, amount: score.totalXp, reason: "Tabuada Flash" } });
      return submission;
    });
    return Response.json({ submitted: true, result: saved.gameResult }, { headers });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return Response.json({ error: "Esta atividade já foi enviada. Atualize a página." }, { status: 409, headers });
    return fail(error);
  }
}
