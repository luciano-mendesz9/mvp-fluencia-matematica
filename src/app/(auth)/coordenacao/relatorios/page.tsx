import type { Metadata } from "next";
import { Suspense } from "react";
import { CoordinationAnalytics } from "@/components/coordination-analytics";

export const metadata: Metadata = { title: "Relatórios da escola | Coordenação" };

export default function Page() {
  return <Suspense fallback={<p role="status">Carregando indicadores…</p>}><CoordinationAnalytics view="reports"/></Suspense>;
}
