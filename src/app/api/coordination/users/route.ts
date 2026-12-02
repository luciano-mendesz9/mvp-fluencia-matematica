import { prisma } from "@/lib/prisma";
import { audit, body, coordinator, email, errorResponse, headers, initialHash, mutation, name, role, status, studentClass, studentCode } from "@/lib/coordination-server";

export async function POST(request: Request) {
  try {
    mutation(request);
    const actor = await coordinator();
    const input = await body(request);
    const userRole = role(input.role);
    const firstName = name(input.firstName, "Nome");
    const lastName = name(input.lastName, "Sobrenome");
    const userStatus = status(input.status);
    const userEmail = userRole === "STUDENT" ? null : email(input.email);
    const classId = userRole === "STUDENT" ? await studentClass(actor.schoolId!, input.classId) : null;
    const accessCode = userRole === "STUDENT" ? await studentCode(input.accessCode) : null;
    const passwordHash = await initialHash();
    const created = await prisma.$transaction(async tx => {
      const user = await tx.user.create({ data: { schoolId: actor.schoolId, firstName, lastName, role: userRole, status: userStatus, email: userEmail, accessCode, classId, passwordHash, mustChangePassword: true } });
      await audit(tx, actor.schoolId!, actor.id, user.id, "USER_CREATED");
      return user;
    });
    return Response.json({ id: created.id, accessCode: created.accessCode }, { status: 201, headers });
  } catch (error) { return errorResponse(error); }
}
