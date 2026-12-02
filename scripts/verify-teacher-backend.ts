import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { evaluateAnswer } from "../src/lib/teacher-grading";

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL ?? "" }) });
const rollback = new Error("Verification transaction rolled back");
const marker = randomUUID();
let globalId = "";

async function main() {
try {
  try {
    await prisma.$transaction(async tx => {
      const school = await tx.school.create({ data: { name: "Verification", address: "Rolled back", inepCode: `VERIFY-${marker}` } });
      const teacher = await tx.user.create({ data: { schoolId: school.id, firstName: "Test", lastName: "Teacher", role: "TEACHER", email: `teacher-${marker}@example.invalid`, passwordHash: "rolled-back" } });
      const student = await tx.user.create({ data: { schoolId: school.id, firstName: "Test", lastName: "Student", role: "STUDENT", accessCode: `VERIFY-${marker}`, passwordHash: "rolled-back" } });
      const schoolClass = await tx.schoolClass.create({ data: { schoolId: school.id, name: "3º ano", gradeYear: 3, academicYear: 2026, shift: "MORNING", teachers: { create: { teacherId: teacher.id } } } });
      await tx.user.update({ where: { id: student.id }, data: { classId: schoolClass.id } });
      const global = await tx.globalQuestion.create({ data: { schoolId: school.id, authorId: teacher.id, status: "PUBLISHED", type: "SUBJECTIVE", prompt: "Quanto é 9 + 8?", topic: "Adição", gradeYear: 3, difficulty: "EASY", options: [], expectedAnswer: "dezessete" } });
      globalId = global.id;
      const activity = await tx.activity.create({ data: { schoolId: school.id, teacherId: teacher.id, classId: schoolClass.id, title: "Teste", description: "Transação revertida", game: "CORRIDA_MATEMATICA", opensAt: new Date("2026-11-20T10:00:00Z"), closesAt: new Date("2026-12-20T10:00:00Z"), questions: { create: { position: 0, sourceGlobalId: global.id, type: global.type, prompt: global.prompt, topic: global.topic, gradeYear: global.gradeYear, difficulty: global.difficulty, options: [], expectedAnswer: global.expectedAnswer } } }, include: { questions: true } });
      const submission = await tx.activitySubmission.create({ data: { activityId: activity.id, studentId: student.id, answers: { create: { questionId: activity.questions[0].id, value: "Dezessete!" } } }, include: { answers: true } });
      const answer = submission.answers[0];
      if (evaluateAnswer(activity.questions[0], answer) !== "correct") throw new Error("Automatic grade failed");
      await tx.activityAnswer.update({ where: { submissionId_questionId: { submissionId: submission.id, questionId: activity.questions[0].id } }, data: { manualGrade: false, reviewedById: teacher.id, reviewedAt: new Date() } });
      if (evaluateAnswer(activity.questions[0], { value: answer.value, manualGrade: false }) !== "incorrect") throw new Error("Manual grade priority failed");
      throw rollback;
    });
  } catch (error) { if (error !== rollback) throw error; }
  if (await prisma.globalQuestion.count({ where: { id: globalId } })) throw new Error("Verification data was not rolled back");
  console.log("Teacher schema, relations, grading and rollback: OK");
} finally { await prisma.$disconnect(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
