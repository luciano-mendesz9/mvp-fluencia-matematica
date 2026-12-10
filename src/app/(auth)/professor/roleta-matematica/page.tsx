import type { Metadata } from "next";
import { RouletteDiagnostic } from "@/components/roulette-diagnostic";
import "./diagnostic.css";

export const metadata: Metadata = { title: "Diagnóstico da Roleta | Fluência Matemática" };
export default function Page() { return <RouletteDiagnostic/>; }
