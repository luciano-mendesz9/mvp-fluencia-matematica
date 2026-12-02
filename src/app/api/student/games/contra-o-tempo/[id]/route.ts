import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { activityState } from "@/lib/student-data";
import { estimatedSeconds } from "@/lib/contra-o-tempo";
import { signGameTicket, verifyGameTicket } from "@/lib/contra-o-tempo-ticket";
import { ApiError, body, mutation, uuid } from "@/lib/coordination-server";
import { scoreGame, type GameAnswer, type GameQuestion, type FinishReason } from "@/lib/contra-o-tempo";

type Context = { params: Promise<{ id: string }> };
const responseHeaders = { "Cache-Control": "private, no-store" };

async function actorAndActivity(id: string) {
  const user = await currentUser();
  if (!user) throw new ApiError(401, "Entre novamente para continuar.");
  if (user.role !== "STUDENT" || user.mustChangePassword || !user.schoolId || !user.classId) throw new ApiError(403, "Acesso não autorizado.");
  if (!uuid(id)) throw new ApiError(400, "Atividade inválida.");
  const activity = await prisma.activity.findFirst({ where: { id, schoolId: user.schoolId, classId: user.classId, game: "CONTRA_O_TEMPO", status: { not: "DRAFT" }, class: { status: "ACTIVE", deletedAt: null } },
    include: { questions: { orderBy: { position: "asc" } }, submissions: { where: { studentId: user.id }, select: { id: true, clientAttemptId: true, gameResult: true } } } });
  if (!activity) throw new ApiError(404, "Atividade não encontrada.");
  return { user, activity };
}

function questionsOf(activity: Awaited<ReturnType<typeof actorAndActivity>>["activity"]): GameQuestion[] {
  return activity.questions.map(item => ({ id: item.id, type: item.type as "OBJECTIVE" | "TRUE_FALSE", prompt: item.prompt, difficulty: item.difficulty,
    options: Array.isArray(item.options) ? item.options.filter((value): value is string => typeof value === "string") : [], correctOption: item.correctOption, correctBoolean: item.correctBoolean }));
}

function fail(error: unknown) {
  if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status, headers: responseHeaders });
  if (error instanceof Error && /Partida|Sequência|Resposta|Tempo|Há questões|O tempo/.test(error.message)) return Response.json({ error: error.message }, { status: 400, headers: responseHeaders });
  console.error("Contra o Tempo API error", error);
  return Response.json({ error: "Não foi possível concluir a partida." }, { status: 500, headers: responseHeaders });
}

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const { user, activity } = await actorAndActivity(id);
    if (activity.submissions.length) return Response.json({ submitted: true, result: activity.submissions[0].gameResult }, { headers: responseHeaders });
    if (activityState(activity) !== "Aberta") throw new ApiError(409, "A atividade não está aberta.");
    const questions = questionsOf(activity);
    if (questions.length < 10 || questions.length > 30 || questions.some(q => q.type !== "OBJECTIVE" && q.type !== "TRUE_FALSE")) throw new ApiError(409, "Esta atividade não está pronta para o jogo.");
    const expiresAt = new Date(Math.max(activity.closesAt.getTime(), Date.now()) + 24 * 60 * 60 * 1000);
    return Response.json({ id: activity.id, title: activity.title, description: activity.description, studentId: user.id, questions,
      baseSeconds: estimatedSeconds(questions), ticket: await signGameTicket(user.id, activity.id, expiresAt), ticketExpiresAt: expiresAt.toISOString() }, { headers: responseHeaders });
  } catch (error) { return fail(error); }
}

export async function POST(request: Request, context: Context) {
  try {
    mutation(request);
    const { id } = await context.params;
    const { user, activity } = await actorAndActivity(id);
    const input = await body(request);
    if (!uuid(input.clientAttemptId)) throw new ApiError(400, "Tentativa inválida.");
    const existing = activity.submissions[0];
    if (existing) {
      if (existing.clientAttemptId !== input.clientAttemptId) throw new ApiError(409, "Esta atividade já foi respondida em outra tentativa.");
      return Response.json({ submitted: true, result: existing.gameResult }, { headers: responseHeaders });
    }
    if (typeof input.ticket !== "string" || !await verifyGameTicket(input.ticket, user.id, id)) throw new ApiError(403, "Pacote da partida inválido ou expirado.");
    if (!Array.isArray(input.answers) || input.answers.length > 30 || !Number.isInteger(input.finishedElapsedMs) ||
      (input.reason !== "completed" && input.reason !== "timeout" && input.reason !== "quit")) throw new ApiError(400, "Partida inválida.");
    const answers = input.answers as GameAnswer[];
    const result = scoreGame(questionsOf(activity), answers, input.finishedElapsedMs as number, input.reason as FinishReason);
    const saved = await prisma.$transaction(async tx => {
      const submission = await tx.activitySubmission.create({ data: { activityId: id, studentId: user.id, clientAttemptId: input.clientAttemptId as string,
        gameResult: { baseSeconds: result.baseSeconds, remainingMs: result.remainingMs, correctCount: result.correctCount, answerXp: result.answerXp, timeBonusXp: result.timeBonusXp, totalXp: result.totalXp, reason: result.reason },
        answers: { create: result.results.map(answer => ({ questionId: answer.questionId, value: answer.value })) } }, select: { id: true, gameResult: true } });
      if (result.totalXp > 0) await tx.xpEvent.create({ data: { studentId: user.id, classId: activity.classId, activityId: id, sourceKey: `contra-o-tempo:${id}:${user.id}`, amount: result.totalXp, reason: "Contra o Tempo" } });
      return submission;
    });
    return Response.json({ submitted: true, result: saved.gameResult }, { headers: responseHeaders });
  } catch (error) {
    // Uma retransmissão concorrente pode encontrar a restrição única após a consulta inicial.
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return Response.json({ error: "Esta atividade já foi enviada. Atualize a página." }, { status: 409, headers: responseHeaders });
    return fail(error);
  }
}
