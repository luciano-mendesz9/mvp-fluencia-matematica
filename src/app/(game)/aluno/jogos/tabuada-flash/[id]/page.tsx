import { requireRole } from "@/lib/auth";
import { TabuadaFlashGame } from "@/components/tabuada-flash-game";
import "../game.css";
import { Suspense } from "react";

export default function TabuadaFlashPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="flash-page"><div className="flash-card">Carregando Tabuada Flash...</div></main>}><GameContent params={params}/></Suspense>;
}

async function GameContent({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("STUDENT");
  const { id } = await params;
  return <TabuadaFlashGame id={id}/>;
}
