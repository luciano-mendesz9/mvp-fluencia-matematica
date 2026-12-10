import type { ReactNode, SVGProps } from "react";
import { Icon, type IconName } from "@/components/icons";

const paths = {
  overview: <><rect x="3" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="3" y="15" width="7" height="6" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/></>,
  government: <><path d="m3 9 9-6 9 6H3ZM4 21h16M5 10v8m5-8v8m4-8v8m5-8v8M3 18h18"/></>,
  pulse: <path d="M2 12h5l3-7 4 14 3-7h5"/>,
  bell: <><path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/></>,
  download: <><path d="M12 3v12m-4-4 4 4 4-4M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></>,
  trend: <path d="m3 17 6-6 4 4 7-8m-6 0h6v6"/>,
  down: <path d="m3 7 6 6 4-4 7 8m-6 0h6v-6"/>,
  target: <><circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4"/><path d="m11 13 9-9m-4 0h4v4"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  warning: <><path d="m10.3 4.4-8 13.7A1.9 1.9 0 0 0 4 21h16a1.9 1.9 0 0 0 1.7-2.9l-8-13.7a2 2 0 0 0-3.4 0Z"/><path d="M12 10v4m0 3h.01"/></>,
  book: <><path d="M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1Zm0 0v14"/></>,
  mobile: <><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 17h2"/></>,
  monitor: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/></>,
  filterList: <path d="M3 6h18M6 12h12m-8 6h4"/>,
  dropdown: <path d="m6 9 6 6 6-6"/>,
  back: <path d="M19 12H5m6-6-6 6 6 6"/>,
} satisfies Record<string, ReactNode>;

export type SecIconName = IconName | keyof typeof paths;

export function SecIcon({ name, size = 20, ...props }: SVGProps<SVGSVGElement> & { name: SecIconName; size?: number }) {
  if (!(name in paths)) return <Icon name={name as IconName} size={size} {...props}/>;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name as keyof typeof paths]}</svg>;
}
