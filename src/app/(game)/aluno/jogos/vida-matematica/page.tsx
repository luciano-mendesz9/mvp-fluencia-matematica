import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { VidaMatematicaGame } from "@/components/vida-matematica-game";
import "./vida.css";

export default function VidaMatematicaPage() {
  return <Suspense fallback={<main className="vida-loading">Preparando sua aventura...</main>}><Game /></Suspense>;
}
async function Game() {
  const user = await requireRole("STUDENT");
  return <VidaMatematicaGame studentId={user.id} firstName={user.firstName} />;
}
