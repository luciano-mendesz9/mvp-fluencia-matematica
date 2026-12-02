import "server-only";
import { randomInt } from "node:crypto";
import { hash } from "bcryptjs";
import { Prisma, type Role, type UserStatus } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { sameOrigin } from "@/lib/auth-request";
import { prisma } from "@/lib/prisma";

export const headers = { "Cache-Control": "no-store" };
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
export function errorResponse(error: unknown) {
  if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status, headers });
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return Response.json({ error: "Já existe um cadastro com esses dados." }, { status: 409, headers });
  console.error("Coordination API error", error);
  return Response.json({ error: "Não foi possível concluir a operação." }, { status: 500, headers });
}
export async function coordinator() {
  const user = await currentUser();
  if (!user) throw new ApiError(401, "Entre novamente para continuar.");
  if (user.role !== "COORDINATOR" || user.mustChangePassword || !user.schoolId) throw new ApiError(403, "Acesso não autorizado.");
  return user;
}
export function mutation(request: Request) { if (!sameOrigin(request)) throw new ApiError(403, "Origem inválida."); }
export async function body(request: Request) {
  try { return await request.json() as Record<string, unknown>; }
  catch { throw new ApiError(400, "Dados inválidos."); }
}
export function uuid(value: unknown): value is string { return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value); }
export function name(value: unknown, label: string) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 80) throw new ApiError(400, `${label} inválido.`);
  return value.trim();
}
export function status(value: unknown): UserStatus {
  if (value === "ativo") return "ACTIVE";
  if (value === "inativo") return "INACTIVE";
  throw new ApiError(400, "Situação inválida.");
}
export function role(value: unknown): Role {
  if (value === "COORDINATOR" || value === "TEACHER" || value === "STUDENT") return value;
  throw new ApiError(400, "Perfil inválido.");
}
export function email(value: unknown) {
  if (typeof value !== "string") throw new ApiError(400, "Email inválido.");
  const normalized = value.trim().toLowerCase();
  if (normalized.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new ApiError(400, "Email inválido.");
  return normalized;
}
export async function studentClass(schoolId: string, classId: unknown) {
  if (classId === null || classId === "" || classId === undefined) return null;
  if (!uuid(classId)) throw new ApiError(400, "Turma inválida.");
  const item = await prisma.schoolClass.findFirst({ where: { id: classId, schoolId, deletedAt: null, status: "ACTIVE" }, select: { id: true } });
  if (!item) throw new ApiError(400, "Turma não pertence à escola ou está inativa.");
  return item.id;
}
export async function validTeachers(schoolId: string, teacherIds: unknown) {
  if (!Array.isArray(teacherIds) || teacherIds.some(id => !uuid(id))) throw new ApiError(400, "Professores inválidos.");
  const ids = [...new Set(teacherIds as string[])];
  const count = await prisma.user.count({ where: { id: { in: ids }, schoolId, role: "TEACHER", status: "ACTIVE", deletedAt: null } });
  if (count !== ids.length) throw new ApiError(400, "Um professor não pertence à escola ou está inativo.");
  return ids;
}
export function parseClass(input: Record<string, unknown>) {
  const className = name(input.name, "Nome da turma");
  const gradeYear = input.gradeYear;
  const academicYear = input.academicYear;
  if (!Number.isInteger(gradeYear) || (gradeYear as number) < 1 || (gradeYear as number) > 5) throw new ApiError(400, "Ano escolar inválido.");
  if (!Number.isInteger(academicYear) || (academicYear as number) < 2020 || (academicYear as number) > 2100) throw new ApiError(400, "Ano letivo inválido.");
  if (input.shift !== "Manhã" && input.shift !== "Tarde") throw new ApiError(400, "Turno inválido.");
  return { name: className, gradeYear: gradeYear as number, academicYear: academicYear as number, shift: input.shift === "Manhã" ? "MORNING" as const : "AFTERNOON" as const, status: status(input.status) };
}
export async function studentCode(proposed?: unknown) {
  const year = new Date().getFullYear();
  if (typeof proposed === "string" && new RegExp(`^ITA${year}\\.(?!0000)\\d{4}$`).test(proposed)) {
    const taken = await prisma.user.findUnique({ where: { accessCode: proposed }, select: { id: true } });
    if (!taken) return proposed;
    throw new ApiError(409, "Código de aluno já utilizado. Tente novamente.");
  }
  for (let attempt = 0; attempt < 100; attempt++) {
    const code = `ITA${year}.${String(randomInt(1, 10000)).padStart(4, "0")}`;
    if (!await prisma.user.findUnique({ where: { accessCode: code }, select: { id: true } })) return code;
  }
  throw new ApiError(409, "Não há código de aluno disponível. Tente novamente.");
}
export async function initialHash() { return hash("12345678", 12); }
export async function ensureAnotherCoordinator(schoolId: string, targetId: string) {
  const count = await prisma.user.count({ where: { schoolId, role: "COORDINATOR", status: "ACTIVE", deletedAt: null, id: { not: targetId } } });
  if (!count) throw new ApiError(409, "A escola precisa manter ao menos um coordenador ativo.");
}
export async function audit(tx: Prisma.TransactionClient, schoolId: string, actorId: string, targetId: string, action: string) {
  await tx.auditEvent.create({ data: { schoolId, actorId, targetId, action } });
}
