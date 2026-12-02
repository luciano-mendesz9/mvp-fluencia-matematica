import "server-only";
import { SignJWT, jwtVerify } from "jose";

function key() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw new Error("JWT_SECRET inválido.");
  return new TextEncoder().encode(value);
}

export async function signGameTicket(studentId: string, activityId: string, expiresAt: Date) {
  return new SignJWT({ activityId }).setProtectedHeader({ alg: "HS256" }).setSubject(studentId)
    .setIssuedAt().setExpirationTime(Math.floor(expiresAt.getTime() / 1000)).sign(key());
}

export async function verifyGameTicket(token: string, studentId: string, activityId: string) {
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return payload.sub === studentId && payload.activityId === activityId;
  } catch { return false; }
}
