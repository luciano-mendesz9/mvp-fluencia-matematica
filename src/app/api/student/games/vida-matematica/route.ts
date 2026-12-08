import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApiError, body, mutation } from "@/lib/coordination-server";
import { gradeVida, stageAvailable, vidaStages, type VidaAnswer, type VidaCharacter } from "@/lib/vida-matematica";

const headers = { "Cache-Control": "private, no-store" };
async function student() {
  const user = await currentUser();
  if (!user) throw new ApiError(401, "Entre novamente para continuar.");
  if (user.role !== "STUDENT" || user.mustChangePassword || !user.schoolId || !user.classId) throw new ApiError(403, "Acesso não autorizado.");
  return user;
}
function fail(error: unknown) {
  if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status, headers });
  if (error instanceof Error && /Resposta|Respostas|Conclua/.test(error.message)) return Response.json({ error: error.message }, { status: 400, headers });
  console.error("Vida Matemática API", error);
  return Response.json({ error: "Não foi possível salvar a missão." }, { status: 500, headers });
}
export async function GET() {
  try {
    const user = await student();
    const rows = await prisma.vidaStageCompletion.findMany({ where: { studentId: user.id }, orderBy: { completedAt: "asc" }, select: { stageId: true, character: true, correctCount: true, totalMs: true, completedAt: true } });
    return Response.json({ studentId: user.id, completed: rows.map(row => ({ ...row, completedAt: row.completedAt.toISOString() })), character: (rows[0]?.character ?? null) }, { headers });
  } catch (error) { return fail(error); }
}
export async function POST(request: Request) {
  try {
    mutation(request);
    const user = await student();
    const input = await body(request);
    const stage = vidaStages.find(item => item.id === input.stageId);
    if (!stage) throw new ApiError(404, "Fase não encontrada.");
    const character = input.character as VidaCharacter;
    if (character !== "keven" && character !== "fernanda") throw new ApiError(400, "Personagem inválido.");
    const existing = await prisma.vidaStageCompletion.findUnique({ where: { studentId_stageId: { studentId: user.id, stageId: stage.id } } });
    if (existing) return Response.json({ saved: true, alreadyCompleted: true, completedAt: existing.completedAt.toISOString() }, { headers });
    const completions = await prisma.vidaStageCompletion.findMany({ where: { studentId: user.id }, select: { stageId: true, completedAt: true, character: true } });
    const index = vidaStages.findIndex(item => item.id === stage.id);
    if (!stageAvailable(index, completions.map(item => ({ stageId: item.stageId, completedAt: item.completedAt.toISOString() })))) throw new ApiError(409, "Esta fase ainda não foi desbloqueada.");
    if (completions.length && completions[0].character !== character) throw new ApiError(409, "Continue com o personagem escolhido na primeira fase.");
    const answers = input.answers as VidaAnswer[];
    const result = gradeVida(stage, answers);
    const saved = await prisma.$transaction(async tx => {
      const completion = await tx.vidaStageCompletion.create({ data: { studentId: user.id, stageId: stage.id, character, answers: JSON.parse(JSON.stringify(answers)), correctCount: result.correctCount, totalMs: result.totalMs } });
      await tx.xpEvent.create({ data: { studentId: user.id, classId: user.classId!, sourceKey: `vida-matematica:${stage.id}:${user.id}`, amount: stage.xp, reason: `Vida Matemática — ${stage.title}` } });
      return completion;
    });
    return Response.json({ saved: true, alreadyCompleted: false, completedAt: saved.completedAt.toISOString(), xp: stage.xp }, { headers });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return Response.json({ error: "A fase já foi registrada. Atualize a página." }, { status: 409, headers });
    return fail(error);
  }
}
