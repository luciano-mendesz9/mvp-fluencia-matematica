import type { SVGProps } from "react";

export type IconName = "home" | "games" | "activities" | "ranking" | "profile" | "arrow" | "lock" | "clock" | "sparkles" | "school" | "check" | "chevron" | "eye" | "eyeOff" | "logout" | "users" | "classes" | "plus" | "search" | "edit" | "trash" | "close" | "menu" | "chart" | "mail" | "calendar" | "filter" | "more";

export function Icon({ name, size = 20, ...props }: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V10Z"/><path d="M9 21v-7h6v7"/></>,
    games: <><rect x="3" y="5" width="18" height="14" rx="5"/><path d="M8 12h5M10.5 9.5v5M17 10h.01M19 13h.01"/></>,
    activities: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3.5h6M9 9h6M9 13h6M9 17h4"/></>,
    ranking: <><path d="M8 21V11h8v10M3 21v-6h5M16 15h5v6M3 21h18"/><path d="m12 2 1 2 2.2.3-1.6 1.6.4 2.2L12 7l-2 1.1.4-2.2-1.6-1.6L11 4Z"/></>,
    profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    arrow: <path d="M5 12h14M13 6l6 6-6 6"/>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    sparkles: <><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2ZM19 17l.6 1.4L21 19l-1.4.6L19 21l-.6-1.4L17 19l1.4-.6L19 17Z"/></>,
    school: <><path d="m3 9 9-6 9 6v12H3V9Z"/><path d="M9 21v-8h6v8M7 10h.01M17 10h.01"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    chevron: <path d="m9 5 7 7-7 7"/>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/></>,
    eyeOff: <><path d="m3 3 18 18M10 6.2A11 11 0 0 1 12 6c6.5 0 10 6 10 6a16 16 0 0 1-3 3.4M6 8.1C3.3 9.7 2 12 2 12s3.5 6 10 6a11 11 0 0 0 4-.7"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M16 3.2a4 4 0 0 1 0 7.6M23 21v-2a4 4 0 0 0-3-3.87"/><circle cx="8.5" cy="7" r="4"/></>,
    classes: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h7M9 20v2M15 20v2"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    search: <><circle cx="10.8" cy="10.8" r="7"/><path d="m16 16 5 5"/></>,
    edit: <><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M5 6l1 15h12l1-15M10 10v7M14 10v7"/></>,
    close: <path d="M5 5l14 14M19 5 5 19"/>,
    menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
    chart: <><path d="M4 20V10M10 20V5M16 20v-8M22 20v-5M2 20h22"/></>,
    mail: <><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></>,
    filter: <><path d="M3 5h18M6 12h12M9 19h6"/></>,
    more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
