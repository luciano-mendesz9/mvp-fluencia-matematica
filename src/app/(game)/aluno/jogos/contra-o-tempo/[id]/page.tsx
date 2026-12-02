import { requireRole } from "@/lib/auth";
import { ContraOTempoGame } from "@/components/contra-o-tempo-game";
import "@/app/(game)/aluno/jogos/contra-o-tempo/game.css";
import { Suspense } from "react";

export default function ContraOTempoPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="ct-game"><div className="ct-content"><div className="ct-panel ct-loading">Carregando desafio...</div></div></main>}><GameContent params={params}/></Suspense>;
}

async function GameContent({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("STUDENT");
  const { id } = await params;
  return <ContraOTempoGame id={id} studentId={user.id} />;
}
