import type { Role } from "@prisma/client";

export function homeForRole(role: Role) {
  if (role === "STUDENT") return "/aluno";
  if (role === "COORDINATOR") return "/coordenacao";
  if (role === "TEACHER") return "/professor";
  return "/admin";
}
