import { prisma } from "@/lib/prisma";
import { ApiError, assignedClass, body, headers, mutation, teacher, teacherError, uuid } from "@/lib/teacher-server";
import { generateFlashQuestions, validateConfig, questionPrompt, type FlashConfig } from "@/lib/tabuada-flash";

export async function POST(request: Request) {
  try {
    mutation(request);
    const actor = await teacher();
    const input = await body(request);
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new ApiError(400, "Dados inválidos.");
    const title = typeof input.title === "string" ? input.title.trim() : "";
    const description = typeof input.description === "string" ? input.description.trim() : "";
    if (!title || title.length > 120 || !description || description.length > 1000 || !uuid(input.classId)) throw new ApiError(400, "Informe título, descrição e turma válidos.");
    const schoolClass = await assignedClass(actor, input.classId, true);
    const opensAt = typeof input.opensAt === "string" ? new Date(input.opensAt) : new Date(NaN);
    const closesAt = typeof input.closesAt === "string" ? new Date(input.closesAt) : new Date(NaN);
    if (!Number.isFinite(opensAt.getTime()) || !Number.isFinite(closesAt.getTime()) || opensAt >= closesAt || closesAt.getTime() <= Date.now()) throw new ApiError(400, "Datas de abertura e fechamento inválidas.");
    let config: FlashConfig;
    try { config = validateConfig(input.config as FlashConfig); } catch { throw new ApiError(400, "Configuração do Tabuada Flash inválida."); }
    const seed = crypto.randomUUID();
    let questions;
    try { questions = generateFlashQuestions(config, seed); } catch (error) { throw new ApiError(400, error instanceof Error ? error.message : "Não foi possível gerar as questões."); }
    const activity = await prisma.$transaction(async tx => {
      const created = await tx.activity.create({ data: {
        schoolId: actor.schoolId!, teacherId: actor.id, classId: schoolClass.id, title, description, topic: "Tabuada", game: "TABUADA_FLASH", opensAt, closesAt, status: "OPEN", flashConfig: { ...config, seed },
        questions: { create: questions.map((question, position) => ({ position, type: "SUBJECTIVE", prompt: questionPrompt(question), topic: "Tabuada", gradeYear: schoolClass.gradeYear, difficulty: question.level, options: [], expectedAnswer: String(question.format === "operand" ? question.terms[question.missingIndex!] : question.result), flashData: question })) },
      }, select: { id: true } });
      await tx.auditEvent.create({ data: { schoolId: actor.schoolId!, actorId: actor.id, targetId: created.id, action: "ACTIVITY_CREATED" } });
      return created;
    });
    return Response.json({ id: activity.id }, { status: 201, headers });
  } catch (error) { return teacherError(error); }
}
