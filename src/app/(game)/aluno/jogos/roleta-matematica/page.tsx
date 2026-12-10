import type { Metadata } from "next";
import { Suspense } from "react";
import { RouletteGame } from "@/components/roulette-game";
import { requireRole } from "@/lib/auth";
import "./roulette.css";

export const metadata: Metadata = { title: "Roleta Matemática | Fluência Matemática" };

export default function Page() {
  return <Suspense fallback={<main className="roulette-loading">Preparando as roletas…</main>}><StudentGame/></Suspense>;
}

async function StudentGame() {
  const student = await requireRole("STUDENT");
  return <RouletteGame studentId={student.id}/>;
}
