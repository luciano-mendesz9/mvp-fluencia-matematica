import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { defaultAvatar, isValidAvatar, parseAvatar } from "../src/lib/avatar-options";

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL ?? "" }) });

async function main() {
  assert(isValidAvatar(defaultAvatar));
  assert(!isValidAvatar({ ...defaultAvatar, skin: "#000000" }));
  assert.deepEqual(parseAvatar({ skin: "#000000" }), defaultAvatar);
  const [students, classes, activities, xpEvents] = await Promise.all([
    prisma.user.count({ where: { role: "STUDENT", status: "ACTIVE", deletedAt: null } }),
    prisma.schoolClass.count({ where: { status: "ACTIVE", deletedAt: null } }),
    prisma.activity.count({ where: { status: { not: "DRAFT" } } }),
    prisma.xpEvent.count(),
  ]);
  const sample = await prisma.user.findFirst({ where: { role: "STUDENT", status: "ACTIVE", deletedAt: null, classId: { not: null } }, select: { id: true, classId: true, schoolId: true } });
  if (sample?.classId && sample.schoolId) {
    const schoolClass = await prisma.schoolClass.findFirst({ where: { id: sample.classId, schoolId: sample.schoolId, status: "ACTIVE", deletedAt: null }, select: { id: true } });
    if (schoolClass) {
      await Promise.all([
        prisma.activity.findMany({ where: { classId: schoolClass.id, schoolId: sample.schoolId, status: { not: "DRAFT" } }, select: { id: true, submissions: { where: { studentId: sample.id }, select: { id: true } } }, take: 1 }),
        prisma.user.findMany({ where: { classId: schoolClass.id, schoolId: sample.schoolId, role: "STUDENT", status: "ACTIVE", deletedAt: null }, select: { id: true, avatar: true, xpEvents: { where: { classId: schoolClass.id }, select: { amount: true } } }, take: 1 }),
      ]);
    }
  }
  console.log(`Consultas do aluno OK: ${students} alunos ativos, ${classes} turmas ativas, ${activities} atividades publicadas, ${xpEvents} eventos de XP.`);
}

main().finally(() => prisma.$disconnect());
