import { randomInt } from "node:crypto";
import { Prisma } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { ApiError, body, errorResponse, mutation, uuid } from "@/lib/coordination-server";
import { answerMs, gradeRound, operations, roundCount, roundTimes, type MatchState, type Operation } from "@/lib/math-roulette";
import { prisma } from "@/lib/prisma";

const headers = { "Cache-Control": "private, no-store" };
const deliveryGraceMs = 1000;

async function student() {
  const user = await currentUser();
  if (!user) throw new ApiError(401, "Entre novamente para jogar.");
  if (user.role !== "STUDENT" || user.mustChangePassword) throw new ApiError(403, "Acesso não autorizado.");
  return user;
}

function shuffle<T>(items: T[]) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

function exercises() {
  const kinds = Object.keys(operations) as Operation[];
  return shuffle([...kinds, ...kinds, ...shuffle([...kinds]).slice(0, 2)]).map((operation, position) => {
    const rightOperand = randomInt(1, 11);
    const leftOperand = operation === "SUBTRACT" ? randomInt(rightOperand, 11)
      : operation === "DIVIDE" ? rightOperand * randomInt(1, 11) : randomInt(1, 11);
    return { position, operation, leftOperand, rightOperand };
  });
}

async function ownMatch(id: string, studentId: string) {
  const match = await prisma.rouletteMatch.findFirst({ where: { id, studentId }, include: { rounds: { orderBy: { position: "asc" } } } });
  if (!match) throw new ApiError(404, "Partida não encontrada.");
  return match;
}

function state(match: Awaited<ReturnType<typeof ownMatch>>) {
  const current = match.rounds.find(round => round.outcome === null);
  const state: MatchState = {
    id: match.id,
    serverNow: Date.now(),
    rounds: match.rounds.flatMap(({ position, operation, leftOperand, rightOperand, outcome, answer, elapsedMs }) =>
      outcome && elapsedMs !== null ? [{ position, operation, leftOperand, rightOperand, outcome, answer, elapsedMs }] : []),
    spin: current?.startedAt ? {
      position: current.position, operation: current.operation, leftOperand: current.leftOperand, rightOperand: current.rightOperand,
      ...roundTimes(current.startedAt.getTime()),
    } : null,
    complete: !!match.completedAt,
  };
  return Response.json(state, { headers });
}

export async function GET(request: Request) {
  try {
    const actor = await student();
    const id = new URL(request.url).searchParams.get("id");
    if (!uuid(id)) throw new ApiError(400, "Partida inválida.");
    return state(await ownMatch(id, actor.id));
  } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request) {
  const receivedAt = Date.now();
  try {
    mutation(request);
    const actor = await student();
    const input = await body(request);
    if (!input || !uuid(input.id)) throw new ApiError(400, "Partida inválida.");
    const { id, action, position, answer } = input;

    if (action === "start") {
      const existing = await prisma.rouletteMatch.findUnique({ where: { id }, select: { studentId: true } });
      if (!existing) {
        const schoolClass = actor.classId && actor.schoolId ? await prisma.schoolClass.findFirst({
          where: { id: actor.classId, schoolId: actor.schoolId, deletedAt: null, status: "ACTIVE" }, select: { id: true },
        }) : null;
        try {
          await prisma.rouletteMatch.create({ data: { id, studentId: actor.id, classId: schoolClass?.id, rounds: { create: exercises() } } });
        } catch (error) {
          if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") throw error;
        }
      }
      return state(await ownMatch(id, actor.id));
    }

    if ((action !== "spin" && action !== "answer") || typeof position !== "number" || !Number.isInteger(position) || position < 0 || position >= roundCount) {
      throw new ApiError(400, "Rodada inválida.");
    }
    const match = await ownMatch(id, actor.id);
    const round = match.rounds[position];
    if (round.outcome !== null) return state(match);
    if (match.rounds.find(item => item.outcome === null)?.position !== position) throw new ApiError(409, "Conclua a rodada anterior.");
    const where = { matchId: id, position, outcome: null };

    if (action === "spin") {
      // A pequena margem dá tempo para o navegador receber o início sem encurtar o giro.
      await prisma.rouletteRound.updateMany({ where: { ...where, startedAt: null }, data: { startedAt: new Date(Date.now() + 160) } });
    } else {
      if (answer !== null && (typeof answer !== "number" || !Number.isInteger(answer) || answer < 0 || answer > 999)) {
        throw new ApiError(400, "Digite um número válido.");
      }
      if (!round.startedAt) throw new ApiError(409, "Gire as roletas antes de responder.");
      const { answerAt } = roundTimes(round.startedAt.getTime());
      if (receivedAt < answerAt) throw new ApiError(409, "Aguarde o início do cronômetro.");
      const elapsed = receivedAt - answerAt;
      if (answer === null && elapsed < answerMs) throw new ApiError(409, "Ainda há tempo para responder.");
      const scored = gradeRound(round, answer, elapsed <= answerMs + deliveryGraceMs ? Math.min(elapsed, answerMs) : elapsed);
      await prisma.$transaction(async tx => {
        const updated = await tx.rouletteRound.updateMany({ where, data: scored });
        if (updated.count && position === roundCount - 1) {
          await tx.rouletteMatch.update({ where: { id }, data: { completedAt: new Date(receivedAt) } });
        }
      });
    }
    return state(await ownMatch(id, actor.id));
  } catch (error) { return errorResponse(error); }
}
