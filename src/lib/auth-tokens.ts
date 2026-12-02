import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@prisma/client";

export const ACCESS_COOKIE = "fm_access";
export const REFRESH_COOKIE = "fm_refresh";
export const ACCESS_SECONDS = 2 * 60 * 60;
export const REFRESH_SECONDS = 7 * 24 * 60 * 60;

export type AccessClaims = { sub: string; sid: string; role: Role; schoolId: string | null; mustChangePassword: boolean };

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw new Error("JWT_SECRET precisa ter pelo menos 32 caracteres.");
  return new TextEncoder().encode(value);
}

export async function signAccess(claims: AccessClaims) {
  return new SignJWT({ sid: claims.sid, role: claims.role, schoolId: claims.schoolId, mustChangePassword: claims.mustChangePassword })
    .setProtectedHeader({ alg: "HS256" }).setSubject(claims.sub).setIssuedAt().setExpirationTime(`${ACCESS_SECONDS}s`).sign(secret());
}

export async function verifyAccess(token?: string): Promise<AccessClaims | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.sid !== "string" || !isRole(payload.role) ||
      (payload.schoolId !== null && typeof payload.schoolId !== "string") ||
      typeof payload.mustChangePassword !== "boolean") return null;
    return { sub: payload.sub, sid: payload.sid, role: payload.role, schoolId: payload.schoolId, mustChangePassword: payload.mustChangePassword };
  } catch { return null; }
}

function isRole(value: unknown): value is Role {
  return value === "ADMIN" || value === "COORDINATOR" || value === "TEACHER" || value === "STUDENT";
}
