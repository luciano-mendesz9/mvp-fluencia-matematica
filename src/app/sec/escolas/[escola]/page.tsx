import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SecretaryDashboard } from "../../_components/dashboard";
import { schools } from "../../_lib/data";

type Props = { params: Promise<{ escola: string }> };

export function generateStaticParams() {
  return schools.map(school => ({ escola: school.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { escola } = await params;
  return { title: schools.find(school => school.id === escola)?.name ?? "Escola" };
}

export default async function SchoolPage({ params }: Props) {
  const { escola } = await params;
  const school = schools.find(item => item.id === escola);
  if (!school) notFound();
  return <SecretaryDashboard school={school} view="school"/>;
}
