import type { Metadata } from "next";
import { SecretaryDashboard } from "../_components/dashboard";

export const metadata: Metadata = { title: "Relatórios" };

export default function Page() {
  return <SecretaryDashboard view="reports"/>;
}
