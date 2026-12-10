import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SecretaryShell } from "./_components/shell";
import "./secretary.css";

export const metadata: Metadata = {
  title: { default: "Secretaria de Educação | Fluência Matemática", template: "%s | Secretaria de Educação" },
  description: "Demonstração do painel municipal do Fluência Matemática com dados fictícios.",
  robots: { index: false, follow: false },
};

export default function SecretaryLayout({ children }: { children: ReactNode }) {
  return <SecretaryShell>{children}</SecretaryShell>;
}
