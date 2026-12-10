"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import { Icon, type IconName } from "@/components/icons";
import { rouletteReportPath } from "@/lib/math-roulette";
import { LogoutButton } from "@/components/logout-button";
import { TeacherProvider, type TeacherIdentity } from "@/lib/teacher-demo";

const navigation: { href: string; label: string; icon: IconName }[] = [
  { href: "/professor/dashboard", label: "Dashboard", icon: "chart" },
  { href: rouletteReportPath, label: "Roleta Matemática", icon: "games" },
  { href: "/professor/atividades", label: "Atividades", icon: "activities" },
  { href: "/professor/banco-de-questoes", label: "Banco de questões", icon: "classes" },
  { href: "/professor/turmas", label: "Minhas turmas", icon: "users" },
];
export function TeacherShell({ identity, children }: { identity: TeacherIdentity; children: React.ReactNode }) {
  const pathname = usePathname();
  const content = (pathname.startsWith("/professor/dashboard") || pathname === rouletteReportPath) ? children : <TeacherProvider identity={identity}>{children}</TeacherProvider>;
  return <div className="teacher-shell">
    <aside className="teacher-sidebar"><Link className="teacher-brand" href="/professor/dashboard"><span className="teacher-brand-mark">✦</span><span><strong>Fluência</strong><strong>Matemática</strong><small>ÁREA DO PROFESSOR</small></span></Link>
      <div className="teacher-school"><Icon name="school" size={18}/><span>{identity.schoolName}</span></div>
      <span className="teacher-nav-label">ORGANIZE SUAS AULAS</span><nav className="teacher-nav" aria-label="Navegação do professor">{navigation.map(item => <Link key={item.href} href={item.href} className={pathname.startsWith(item.href) ? "active" : ""} aria-current={pathname.startsWith(item.href) ? "page" : undefined}><Icon name={item.icon} size={19}/>{item.label}</Link>)}</nav>
      <div className="teacher-sidebar-bottom"><div className="teacher-help"><span>✦</span><strong>Aprender juntos transforma.</strong><small>Planeje, acompanhe e celebre cada avanço.</small></div><LogoutButton className="teacher-logout" /></div>
    </aside>
    <div className="teacher-frame"><header className="teacher-topbar"><div className="teacher-mobile-brand">✦ Fluência Matemática</div><span className="teacher-top-school"><Icon name="school" size={17}/>{identity.schoolName}</span><div className="teacher-top-actions"><LogoutButton className="teacher-mobile-logout"/><span className="teacher-top-person"><span className="teacher-avatar">{identity.firstName[0]}{identity.lastName[0]}</span><span><strong>{identity.firstName} {identity.lastName}</strong><small>Professor(a)</small></span></span></div></header><main className="teacher-main">{content}</main></div>
    <nav className="teacher-bottom-nav" aria-label="Navegação do professor no celular">{navigation.map(item => <Link key={item.href} href={item.href} className={pathname.startsWith(item.href) ? "active" : ""}><Icon name={item.icon} size={20}/><span>{item.label === "Banco de questões" ? "Questões" : item.href === rouletteReportPath ? "Roleta" : item.label}</span></Link>)}</nav>
    <Toaster position="top-right" richColors closeButton />
  </div>;
}
