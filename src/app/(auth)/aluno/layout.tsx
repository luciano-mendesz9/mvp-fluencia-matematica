import { StudentShell } from "@/components/student-shell";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { AvatarProvider } from "@/components/avatar";
import { parseAvatar } from "@/lib/avatar-options";

export default function AlunoLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p>Carregando...</p>}><StudentArea>{children}</StudentArea></Suspense>;
}

async function StudentArea({ children }: { children: React.ReactNode }) {
  const user = await requireRole("STUDENT");
  return <AvatarProvider initialAvatar={parseAvatar(user.avatar)}><StudentShell firstName={user.firstName} schoolName={user.school?.name ?? "Escola"}>{children}</StudentShell></AvatarProvider>;
}
