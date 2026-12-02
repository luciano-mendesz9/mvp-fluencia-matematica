import { randomInt } from "node:crypto";
import { hash } from "bcryptjs";
import type { Role } from "@prisma/client";
import { db } from "./db";
import { required, rl } from "./prompts";

const roles: Record<string, Role> = { admin: "ADMIN", student: "STUDENT", coordinator: "COORDINATOR", teacher: "TEACHER" };

async function main() {
try {
  const argument = process.argv[2]?.replace(/^--?/, "").toLowerCase();
  const role = argument && roles[argument];
  if (!role) throw new Error("Uso: npm run create-user -- admin|student|coordinator|teacher");
  const firstName = await required("Primeiro nome");
  const lastName = await required("Sobrenome");
  let schoolId: string | null = null;
  if (role !== "ADMIN") {
    schoolId = await required("ID da escola");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(schoolId)) throw new Error("ID da escola inválido.");
    const school = await db.school.findUnique({ where: { id: schoolId }, select: { name: true } });
    if (!school) throw new Error("Escola não encontrada.");
    console.log(`Escola: ${school.name}`);
  }
  let email: string | null = null;
  if (role !== "STUDENT") {
    email = (await required("Email")).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Email inválido.");
  }
  const password = role === "ADMIN" ? await required("Senha inicial do administrador (mínimo 10 caracteres)") : "12345678";
  if (role === "ADMIN" && password.length < 10) throw new Error("A senha do administrador precisa ter pelo menos 10 caracteres.");
  const passwordHash = await hash(password, 12);
  let accessCode: string | null = null;
  if (role === "STUDENT") {
    const year = new Date().getFullYear();
    for (let attempt = 0; attempt < 100; attempt++) {
      const candidate = `ITA${year}.${String(randomInt(1, 10000)).padStart(4, "0")}`;
      if (!await db.user.findUnique({ where: { accessCode: candidate }, select: { id: true } })) { accessCode = candidate; break; }
    }
    if (!accessCode) throw new Error("Não foi possível gerar um código livre.");
  }
  const user = await db.user.create({ data: { firstName, lastName, schoolId, role, email, accessCode, passwordHash, mustChangePassword: true } });
  console.log(`Usuário criado. ID: ${user.id}`);
  console.log(`Login: ${user.email ?? user.accessCode}`);
  if (role !== "ADMIN") console.log("Senha inicial: 12345678 (troca obrigatória no primeiro acesso)");
} catch (error) {
  console.error(error instanceof Error ? error.message : "Erro ao criar usuário.");
  process.exitCode = 1;
} finally { rl.close(); await db.$disconnect(); }

}
void main();
