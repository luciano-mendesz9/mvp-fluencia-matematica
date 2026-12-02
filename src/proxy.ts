import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE, verifyAccess } from "@/lib/auth-tokens";
import { homeForRole } from "@/lib/auth-routes";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const claims = await verifyAccess(request.cookies.get(ACCESS_COOKIE)?.value);
  const refresh = request.cookies.has(REFRESH_COOKIE);
  const destination = (target: string) => NextResponse.redirect(new URL(target, request.url));

  if (path === "/login") {
    if (claims) return destination(claims.mustChangePassword ? "/alterar-senha" : homeForRole(claims.role));
    return NextResponse.next();
  }
  if (path === "/renovar") return NextResponse.next();
  if (!claims) return destination(refresh ? `/renovar?returnTo=${encodeURIComponent(path)}` : "/login");
  if (claims.mustChangePassword) return path === "/alterar-senha" ? NextResponse.next() : destination("/alterar-senha");
  if (path === "/alterar-senha") return destination(homeForRole(claims.role));

  const role = path.startsWith("/aluno") ? "STUDENT"
    : path.startsWith("/coordenacao") ? "COORDINATOR"
    : path.startsWith("/professor") ? "TEACHER" : "ADMIN";
  return claims.role === role ? NextResponse.next() : destination(homeForRole(claims.role));
}

export const config = { matcher: ["/login", "/renovar", "/alterar-senha", "/aluno/:path*", "/coordenacao/:path*", "/professor/:path*", "/admin/:path*"] };
