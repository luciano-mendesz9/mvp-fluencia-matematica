import type { Metadata } from "next";
import { SecretaryDashboard } from "../_components/dashboard";

export const metadata: Metadata = { title: "Central de alertas" };

export default function Page() {
  return <SecretaryDashboard view="alerts"/>;
}
