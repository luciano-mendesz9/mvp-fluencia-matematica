"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, Suspense, useContext, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { defaultFilters, snapshot, type Filters } from "../_lib/data";
import { SecIcon, type SecIconName } from "./ui-icons";

const navigation: { href: string; name: string; compact: string; icon: SecIconName }[] = [
  { href: "/sec", name: "Visão geral", compact: "Início", icon: "overview" },
  { href: "/sec/escolas", name: "Escolas", compact: "Escolas", icon: "school" },
  { href: "/sec/aprendizagem", name: "Aprendizagem", compact: "Aprender", icon: "chart" },
  { href: "/sec/acessos", name: "Uso e acessos", compact: "Acessos", icon: "pulse" },
  { href: "/sec/alertas", name: "Central de alertas", compact: "Alertas", icon: "bell" },
  { href: "/sec/relatorios", name: "Relatórios", compact: "Relatórios", icon: "activities" },
];

const FilterContext = createContext({
  filters: defaultFilters,
  setFilters: (_filters: Filters) => { void _filters; },
});
export const useFilters = () => useContext(FilterContext);

const alertStorageKey = "fluencia-sec-demo:alerts:v1";
const alertStorageEvent = "fluencia-sec-alerts";
let fallbackReviewed = "[]";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(alertStorageEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(alertStorageEvent, listener);
  };
}

function getReviewed() {
  try { return window.localStorage.getItem(alertStorageKey) ?? fallbackReviewed; }
  catch { return fallbackReviewed; }
}

export function useReviewedAlerts() {
  const data = useSyncExternalStore(subscribe, getReviewed, () => "[]");
  const reviewed = new Set<string>();
  try {
    const parsed: unknown = JSON.parse(data);
    if (Array.isArray(parsed)) {
      for (const id of parsed) if (typeof id === "string") reviewed.add(id);
    }
  } catch { /* A demonstração volta à lista inicial se o armazenamento estiver corrompido. */ }
  return {
    reviewed,
    toggle(id: string) {
      if (reviewed.has(id)) reviewed.delete(id);
      else reviewed.add(id);
      fallbackReviewed = JSON.stringify([...reviewed]);
      try { window.localStorage.setItem(alertStorageKey, fallbackReviewed); }
      catch { /* O estado em memória mantém a triagem disponível. */ }
      window.dispatchEvent(new Event(alertStorageEvent));
    },
  };
}

function NavLinks({ path }: { path: string }) {
  return navigation.map(item => {
    const active = item.href === "/sec" ? path === item.href : path === item.href || path.startsWith(`${item.href}/`);
    return <Link key={item.href} href={item.href} className={active ? "sec-nav-active" : undefined}
      aria-current={active ? (item.href === path ? "page" : "location") : undefined}>
      <SecIcon name={item.icon} size={19}/>
      <span className="sec-nav-full">{item.name}</span><span className="sec-nav-compact">{item.compact}</span>
    </Link>;
  });
}

function ActiveNav() {
  return <NavLinks path={usePathname()}/>;
}

export function SecretaryShell({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  return <FilterContext.Provider value={{ filters, setFilters }}>
    <div className="sec-shell">
      <a className="sec-skip" href="#sec-content">Ir para o conteúdo</a>
      <aside className="sec-sidebar">
        <Link href="/sec" className="sec-brand">
          <span className="sec-brand-mark" aria-hidden="true">✦</span>
          <span><strong>Fluência</strong><strong>Matemática</strong></span>
        </Link>
        <div className="sec-sidebar-context">
          <span className="sec-context-icon"><SecIcon name="government" size={19}/></span>
          <span><small>SECRETARIA DE EDUCAÇÃO</small><strong>Rede municipal</strong></span>
        </div>
        <span className="sec-nav-caption">GESTÃO MUNICIPAL</span>
        <nav className="sec-nav" aria-label="Navegação da Secretaria">
          <Suspense fallback={<NavLinks path=""/>}><ActiveNav/></Suspense>
        </nav>
        <div className="sec-sidebar-footer">
          <Icon name="calendar" size={18}/>
          <span><strong>Base demonstrativa</strong><small>Dados até {snapshot}</small></span>
        </div>
      </aside>
      <div className="sec-frame">
        <header className="sec-topbar">
          <div className="sec-top-context">
            <span className="sec-brand-mark sec-mobile-mark" aria-hidden="true">✦</span>
            <SecIcon name="government" size={18} className="sec-desktop-mark"/>
            <span>Secretaria de Educação</span>
          </div>
          <div className="sec-top-actions">
            <span className="sec-demo"><i/> Demonstração</span>
            <Link className="sec-icon-button sec-top-bell" href="/sec/alertas" aria-label="Abrir central de alertas"><SecIcon name="bell" size={19}/></Link>
            <span className="sec-profile"><span className="sec-avatar" aria-hidden="true">SE</span><span className="sec-profile-name"><strong>Secretário</strong><small>Gestão municipal</small></span></span>
          </div>
        </header>
        <main className="sec-content" id="sec-content">{children}</main>
      </div>
      <nav className="sec-mobile-nav" aria-label="Navegação da Secretaria no celular">
        <Suspense fallback={<NavLinks path=""/>}><ActiveNav/></Suspense>
      </nav>
    </div>
  </FilterContext.Provider>;
}
