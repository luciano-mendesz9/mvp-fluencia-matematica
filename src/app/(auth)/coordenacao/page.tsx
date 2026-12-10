import type { Metadata } from "next";
import { Suspense } from "react";
import { CoordinationAnalytics } from "@/components/coordination-analytics";

export const metadata: Metadata = { title: "Visão geral | Coordenação" };

export default function Page() {
  return <Suspense fallback={<p role="status">Carregando indicadores…</p>}><CoordinationAnalytics view="dashboard"/></Suspense>;
}
