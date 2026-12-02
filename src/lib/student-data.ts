import "server-only";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { parseAvatar } from "@/lib/avatar-options";
import { evaluateAnswer } from "@/lib/teacher-grading";

export function activityState(activity: { status: "DRAFT" | "OPEN" | "CLOSED"; manualOverride: "DRAFT" | "OPEN" | "CLOSED" | null; opensAt: Date; closesAt: Date }, now = new Date()) {
  if (activity.manualOverride === "CLOSED" || activity.status === "CLOSED") return "Fechada";
  if (activity.manualOverride === "OPEN") return "Aberta";
  if (activity.status === "DRAFT") return "Rascunho";
  if (now < activity.opensAt) return "Agendada";
  if (now >= activity.closesAt) return "Fechada";
  return "Aberta";
}

function publicName(firstName: string, lastName: string) {
  return `${firstName} ${lastName.trim().charAt(0).toUpperCase()}.`;
}

export async function getStudentData() {
  const user = await requireRole("STUDENT");
  const schoolId = user.schoolId;
  const schoolClass = schoolId && user.classId ? await prisma.schoolClass.findFirst({
    where: { id: user.classId, schoolId, status: "ACTIVE", deletedAt: null },
    select: { id: true, name: true, gradeYear: true, academicYear: true },
  }) : null;
  const [students, activities, ownXp] = await Promise.all([
    schoolClass ? prisma.user.findMany({
      where: { classId: schoolClass.id, schoolId, role: "STUDENT", status: "ACTIVE", deletedAt: null },
      select: { id: true, firstName: true, lastName: true, avatar: true, xpEvents: { where: { classId: schoolClass.id }, select: { amount: true } } },
    }) : Promise.resolve([]),
    schoolClass ? prisma.activity.findMany({
      where: { classId: schoolClass.id, schoolId: schoolId!, status: { not: "DRAFT" }, OR: [{ archivedAt: null }, { submissions: { some: { studentId: user.id } } }] },
      orderBy: [{ createdAt: "desc" }],
      select: { id: true, title: true, description: true, topic: true, game: true, opensAt: true, closesAt: true, status: true, manualOverride: true, createdAt: true,
        teacher: { select: { firstName: true, lastName: true } },
        questions: { select: { id: true, type: true, expectedAnswer: true, correctOption: true, correctBoolean: true } },
        submissions: { where: { studentId: user.id }, select: { id: true, submittedAt: true, gameResult: true, answers: { select: { questionId: true, value: true, manualGrade: true, isCorrect: true } } } },
      },
    }) : Promise.resolve([]),
    prisma.xpEvent.aggregate({ where: { studentId: user.id }, _sum: { amount: true } }),
  ]);
  const leaderboard = students.map(item => ({
    id: item.id, name: publicName(item.firstName, item.lastName), firstName: item.firstName,
    avatar: parseAvatar(item.avatar), xp: item.xpEvents.reduce((total, event) => total + event.amount, 0), self: item.id === user.id,
  })).sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name, "pt-BR") || a.id.localeCompare(b.id));
  const myXp = ownXp._sum.amount ?? 0;
  const myPosition = leaderboard.findIndex(item => item.self);
  const myClassXp = myPosition < 0 ? 0 : leaderboard[myPosition].xp;
  const now = new Date();
  const activityList = activities.map(item => {
    const submission = item.submissions[0];
    const answerByQuestion = new Map(submission?.answers.map(answer => [answer.questionId, answer]) ?? []);
    const pendingReview = !!submission && item.questions.some(question => {
      if (question.type !== "SUBJECTIVE") return false;
      const answer = answerByQuestion.get(question.id);
      return answer && evaluateAnswer(question, answer) === "pending";
    });
    return {
      id: item.id, title: item.title, description: item.description, topic: item.topic, game: item.game,
      teacher: `${item.teacher.firstName} ${item.teacher.lastName}`, opensAt: item.opensAt.toISOString(), closesAt: item.closesAt.toISOString(),
      createdAt: item.createdAt.toISOString(), questionCount: item.questions.length,
      state: activityState(item, now), submissionStatus: submission ? pendingReview ? "Aguardando correção" : "Respondida" : null,
      submittedAt: submission?.submittedAt.toISOString() ?? null,
      gameXp: submission?.gameResult && typeof submission.gameResult === "object" && !Array.isArray(submission.gameResult) && typeof submission.gameResult.totalXp === "number" ? submission.gameResult.totalXp : null,
    };
  });
  return {
    student: { id: user.id, firstName: user.firstName, fullName: `${user.firstName} ${user.lastName}`, school: user.school?.name ?? "Escola", className: schoolClass?.name ?? null,
      classYear: schoolClass?.academicYear ?? null, avatar: parseAvatar(user.avatar), xp: myXp,
      classXp: myClassXp,
      position: myPosition < 0 ? null : 1 + leaderboard.filter(person => person.xp > myClassXp).length,
      classSize: leaderboard.length },
    leaderboard, activities: activityList,
  };
}
