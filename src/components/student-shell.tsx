"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";
import { StudentAvatar } from "@/components/avatar";
import { LogoutButton } from "@/components/logout-button";

const nav: { label: string; href: string; icon: IconName }[] = [
  { label: "Início", href: "/aluno", icon: "home" },
  { label: "Vitrine de Jogos", href: "/aluno/vitrine", icon: "games" },
  { label: "Atividades", href: "/aluno/atividades", icon: "activities" },
  { label: "Ranking", href: "/aluno/ranking", icon: "ranking" },
  { label: "Perfil", href: "/aluno/perfil", icon: "profile" },
];

function Brand() {
  return <Link href="/aluno" className="brand" aria-label="Fluência Matemática, ir para início">
    <span className="brand-mark"><span>✦</span></span>
    <span className="brand-name">Fluência<span>Matemática</span></span>
  </Link>;
}

export function StudentShell({ children, firstName, schoolName }: { children: React.ReactNode; firstName: string; schoolName: string }) {
  const pathname = usePathname();
  return <div className="app-shell">
    <aside className="sidebar">
      <Brand />
      <div className="sidebar-caption">MENU PRINCIPAL</div>
      <nav className="sidebar-nav" aria-label="Navegação do aluno">
        {nav.map(item => <Link key={item.href} href={item.href} className={`nav-link ${pathname === item.href ? "active" : ""}`} aria-current={pathname === item.href ? "page" : undefined}><Icon name={item.icon}/><span>{item.label}</span></Link>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-help"><span className="sidebar-help-star">✦</span><strong>Aprender é uma aventura!</strong><small>Continue praticando e brilhe ainda mais.</small></div>
        <LogoutButton className="logout-link" />
      </div>
    </aside>
    <div className="main-frame">
      <header className="topbar">
        <div className="mobile-brand"><Brand /></div>
        <div className="topbar-school"><Icon name="school" size={18}/><span>{schoolName}</span></div>
        <div className="topbar-right"><Link href="/aluno/perfil" className="topbar-user" aria-label={`Ir para o perfil de ${firstName}`}><StudentAvatar size={42}/><span>{firstName}</span></Link></div>
      </header>
      <main className="main-content">{children}</main>
    </div>
    <nav className="bottom-nav" aria-label="Navegação do aluno">
      {nav.map(item => <Link key={item.href} href={item.href} className={`bottom-link ${pathname === item.href ? "active" : ""}`} aria-current={pathname === item.href ? "page" : undefined}><Icon name={item.icon} size={21}/><span>{item.label === "Vitrine de Jogos" ? "Jogos" : item.label}</span></Link>)}
    </nav>
  </div>;
}
