import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { evaluateAnswer } from "../src/lib/teacher-grading";
import { generateFlashQuestions, orderForStudent, questionPrompt, scoreFlash, type FlashConfig, type FlashQuestion } from "../src/lib/tabuada-flash";

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL ?? "" }) });
const rollback = new Error("Rollback Tabuada Flash verification");
const marker = randomUUID();
const config: FlashConfig = { operations: ["+", "-", "*", "/"], tables: [2, 7], levels: ["EASY", "MEDIUM", "HARD"], count: 10 };
let activityId = "";

async function main() {
  try {
    try {
      await prisma.$transaction(async tx => {
        const school = await tx.school.create({ data: { name: "Flash verification", address: "Rolled back", inepCode: `FLASH-${marker}` } });
        const teacher = await tx.user.create({ data: { schoolId: school.id, firstName: "Test", lastName: "Teacher", role: "TEACHER", email: `teacher-${marker}@example.invalid`, passwordHash: "rolled-back" } });
        const student = await tx.user.create({ data: { schoolId: school.id, firstName: "Test", lastName: "Student", role: "STUDENT", accessCode: `FLASH-${marker}`, passwordHash: "rolled-back" } });
        const schoolClass = await tx.schoolClass.create({ data: { schoolId: school.id, name: "3º ano", gradeYear: 3, academicYear: 2026, shift: "MORNING" } });
        await tx.user.update({ where: { id: student.id }, data: { classId: schoolClass.id } });
        const generated = generateFlashQuestions(config, marker);
        const activity = await tx.activity.create({ data: { schoolId: school.id, teacherId: teacher.id, classId: schoolClass.id, title: "Flash verification", description: "Rolled back", game: "TABUADA_FLASH", status: "OPEN", opensAt: new Date("2026-11-30T10:00:00Z"), closesAt: new Date("2026-12-30T10:00:00Z"), flashConfig: { ...config, seed: marker }, questions: { create: generated.map((question, position) => ({ position, type: "SUBJECTIVE", prompt: questionPrompt(question), topic: "Tabuada", gradeYear: 3, difficulty: question.level, options: [], expectedAnswer: String(question.result), flashData: question })) } }, include: { questions: true } });
        activityId = activity.id;
        const questions: FlashQuestion[] = activity.questions.map(item => ({ ...(item.flashData as object), id: item.id } as FlashQuestion));
        const ordered = orderForStudent(questions, student.id, activity.id);
        const answers = ordered.map(question => ({ questionId: question.id, value: question.mode === "blocks" ? "[]" : String(question.format === "operand" ? question.terms[question.missingIndex!] : question.result), elapsedMs: 800, attempts: 1 }));
        const score = scoreFlash(ordered, answers);
        const submission = await tx.activitySubmission.create({ data: { activityId: activity.id, studentId: student.id, clientAttemptId: randomUUID(), gameResult: { totalXp: score.totalXp, correctCount: score.correctCount, averageMs: score.averageMs }, answers: { create: score.results.map(result => ({ questionId: result.questionId, value: result.value, elapsedMs: result.elapsedMs, attempts: result.attempts, responseMode: questions.find(q => q.id === result.questionId)!.mode, promptFormat: questions.find(q => q.id === result.questionId)!.format, isCorrect: result.correct })) } }, include: { answers: true } });
        if (submission.answers.length !== 10 || submission.answers.some(answer => answer.elapsedMs !== 800 || answer.attempts !== 1)) throw new Error("Flash answer metadata was not persisted");
        if (submission.answers.some(answer => evaluateAnswer(activity.questions.find(q => q.id === answer.questionId)!, answer) !== (answer.isCorrect ? "correct" : "incorrect"))) throw new Error("Flash grading was not persisted");
        if (score.correctCount < 1 || score.totalXp < 1) throw new Error("Flash scoring failed");
        throw rollback;
      });
    } catch (error) { if (error !== rollback) throw error; }
    if (await prisma.activity.count({ where: { id: activityId } })) throw new Error("Flash verification data was not rolled back");
    console.log("Tabuada Flash schema, persistence, grading and rollback: OK");
  } finally { await prisma.$disconnect(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
