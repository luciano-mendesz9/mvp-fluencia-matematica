import { ClassDetail } from "@/components/class-detail";
import { Suspense } from "react";

export default function ClassPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="coord-page"><div className="coord-panel">Carregando turma…</div></div>}><ClassContent params={params}/></Suspense>;
}

async function ClassContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClassDetail id={id}/>;
}
