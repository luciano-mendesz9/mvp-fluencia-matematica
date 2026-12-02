import { CoordinationShell } from "@/components/coordination-shell";
import "./coordination.css";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";

export default function CoordinationLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p>Carregando...</p>}><CoordinationArea>{children}</CoordinationArea></Suspense>;
}

async function CoordinationArea({ children }: { children: React.ReactNode }) {
  const user = await requireRole("COORDINATOR");
  return <CoordinationShell firstName={user.firstName} lastName={user.lastName} schoolName={user.school?.name ?? "Escola"}>{children}</CoordinationShell>;
}
