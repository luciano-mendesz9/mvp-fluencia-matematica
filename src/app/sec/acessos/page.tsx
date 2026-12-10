import type { Metadata } from "next";
import { SecretaryDashboard } from "../_components/dashboard";

export const metadata: Metadata = { title: "Uso e acessos" };

export default function Page() {
  return <SecretaryDashboard view="usage"/>;
}
