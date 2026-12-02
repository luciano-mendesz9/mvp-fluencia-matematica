import { coordinator, errorResponse, headers } from "@/lib/coordination-server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const actor = await coordinator();
    const [users, classes] = await Promise.all([
      prisma.user.findMany({ where: { schoolId: actor.schoolId!, deletedAt: null, role: { in: ["COORDINATOR", "TEACHER", "STUDENT"] } }, select: { id: true, firstName: true, lastName: true, role: true, status: true, email: true, accessCode: true, classId: true, createdAt: true }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }] }),
      prisma.schoolClass.findMany({ where: { schoolId: actor.schoolId!, deletedAt: null }, include: { teachers: { select: { teacherId: true } } }, orderBy: [{ gradeYear: "asc" }, { name: "asc" }] }),
    ]);
    return Response.json({
      school: { name: actor.school!.name, inepCode: actor.school!.inepCode },
      viewer: { firstName: actor.firstName },
      users: users.map(user => ({ ...user, email: user.email ?? "", accessCode: user.accessCode ?? "", classId: user.classId ?? null, status: user.status === "ACTIVE" ? "ativo" : "inativo", createdAt: user.createdAt.toISOString().slice(0, 10) })),
      classes: classes.map(item => ({ id: item.id, name: item.name, gradeYear: item.gradeYear, academicYear: item.academicYear, shift: item.shift === "MORNING" ? "Manhã" : "Tarde", status: item.status === "ACTIVE" ? "ativo" : "inativo", teacherIds: item.teachers.map(teacher => teacher.teacherId) })),
    }, { headers });
  } catch (error) { return errorResponse(error); }
}
