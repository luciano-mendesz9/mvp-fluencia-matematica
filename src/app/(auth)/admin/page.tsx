import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";

export default function AdminPage() { return <Suspense fallback={<p>Carregando...</p>}><AdminContent/></Suspense>; }
async function AdminContent() {
  const user = await requireRole("ADMIN");
  return <main style={{ padding: 40 }}><h1>Olá, {user.firstName}</h1><p>A área administrativa está em construção.</p><LogoutButton className="logout-link" /></main>;
}
