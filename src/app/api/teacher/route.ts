import { prisma } from "@/lib/prisma";
import { evaluateAnswer } from "@/lib/teacher-grading";
import { headers, questionDto, teacher, teacherError } from "@/lib/teacher-server";

export async function GET() {
  try {
    const actor = await teacher();
    const [classes, activities, globals] = await Promise.all([
      prisma.schoolClass.findMany({
        where: { schoolId: actor.schoolId!, deletedAt: null, teachers: { some: { teacherId: actor.id } } },
        select: { id: true, name: true, gradeYear: true, academicYear: true, shift: true, students: { where: { role: "STUDENT", deletedAt: null }, select: { id: true, firstName: true, lastName: true, accessCode: true, status: true, createdAt: true, _count: { select: { activitySubmissions: true } } }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }] } },
        orderBy: [{ gradeYear: "asc" }, { name: "asc" }],
      }),
      prisma.activity.findMany({
        where: { teacherId: actor.id, schoolId: actor.schoolId! },
        include: { class: { select: { name: true } }, questions: { orderBy: { position: "asc" } }, submissions: { include: { answers: true, student: { select: { firstName: true, lastName: true, accessCode: true } } } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.globalQuestion.findMany({
        where: { deletedAt: null, OR: [{ status: "PUBLISHED" }, { authorId: actor.id }] },
        include: { author: { select: { firstName: true, lastName: true } }, school: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    return Response.json({
      classes: classes.map(item => ({ id: item.id, name: item.name, gradeYear: item.gradeYear, academicYear: item.academicYear, shift: item.shift === "MORNING" ? "Manhã" : "Tarde", students: item.students.map(student => ({ id: student.id, name: `${student.firstName} ${student.lastName}`, accessCode: student.accessCode ?? "", status: student.status, createdAt: student.createdAt.toISOString().slice(0, 10), hasHistory: student._count.activitySubmissions > 0 })) })),
      activities: activities.map(item => ({ id: item.id, teacherId: item.teacherId, title: item.title, description: item.description, classId: item.classId, className: item.class.name, opensAt: item.opensAt.toISOString(), closesAt: item.closesAt.toISOString(), topic: item.topic ?? "", game: item.game, status: item.status, manualOverride: item.manualOverride, archivedAt: item.archivedAt?.toISOString() ?? null, flashConfig: item.flashConfig, createdAt: item.createdAt.toISOString(), questions: item.questions.map(questionDto) })),
      submissions: activities.flatMap(item => item.submissions.map(submission => ({ id: submission.id, activityId: submission.activityId, studentId: submission.studentId, studentName: `${submission.student.firstName} ${submission.student.lastName}`, studentAccessCode: submission.student.accessCode ?? "", submittedAt: submission.submittedAt.toISOString(), gameResult: submission.gameResult, answers: submission.answers.map(answer => { const question = item.questions.find(entry => entry.id === answer.questionId); return { questionId: answer.questionId, value: answer.value, manualGrade: answer.manualGrade ?? undefined, feedback: answer.feedback ?? undefined, elapsedMs: answer.elapsedMs, attempts: answer.attempts, responseMode: answer.responseMode, promptFormat: answer.promptFormat, isCorrect: answer.isCorrect, result: question ? evaluateAnswer(question, answer) : "unanswered" }; }) }))),
      globals: globals.map(item => ({ id: item.id, authorId: item.authorId, authorName: `${item.author.firstName} ${item.author.lastName}`, schoolName: item.school.name, status: item.status, createdAt: item.createdAt.toISOString(), question: questionDto(item) })),
    }, { headers });
  } catch (error) { return teacherError(error); }
}
