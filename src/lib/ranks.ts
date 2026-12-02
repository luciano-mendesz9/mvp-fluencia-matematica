import bronzeI from "@/assets/ranks/bronze-i.svg";
import bronzeII from "@/assets/ranks/bronze-ii.svg";
import bronzeIII from "@/assets/ranks/bronze-iii.svg";
import prataI from "@/assets/ranks/prata-i.svg";
import prataII from "@/assets/ranks/prata-ii.svg";
import prataIII from "@/assets/ranks/prata-iii.svg";
import ouroI from "@/assets/ranks/ouro-i.svg";
import ouroII from "@/assets/ranks/ouro-ii.svg";
import ouroIII from "@/assets/ranks/ouro-iii.svg";
import platinaI from "@/assets/ranks/platina-i.svg";
import platinaII from "@/assets/ranks/platina-ii.svg";
import platinaIII from "@/assets/ranks/platina-iii.svg";
import diamanteI from "@/assets/ranks/diamante-i.svg";
import diamanteII from "@/assets/ranks/diamante-ii.svg";
import diamanteIII from "@/assets/ranks/diamante-iii.svg";
import especialistaI from "@/assets/ranks/especialista-i.svg";
import especialistaII from "@/assets/ranks/especialista-ii.svg";
import especialistaIII from "@/assets/ranks/especialista-iii.svg";

const tiers = [
  { name: "Bronze", icons: [bronzeI, bronzeII, bronzeIII] },
  { name: "Prata", icons: [prataI, prataII, prataIII] },
  { name: "Ouro", icons: [ouroI, ouroII, ouroIII] },
  { name: "Platina", icons: [platinaI, platinaII, platinaIII] },
  { name: "Diamante", icons: [diamanteI, diamanteII, diamanteIII] },
  { name: "Especialista", icons: [especialistaI, especialistaII, especialistaIII] },
] as const;
const thresholds = [0, 100, 220, 360, 520, 700, 850, 1100, 1400, 1750, 2150, 2600, 3100, 3650, 4250, 4900, 5600, 6400];
const divisions = ["I", "II", "III"] as const;

export function getRank(xp: number) {
  const index = Math.max(0, thresholds.findLastIndex((threshold) => xp >= threshold));
  const tier = tiers[Math.floor(index / 3)];
  const next = thresholds[index + 1] ?? null;
  return {
    title: `${tier.name} ${divisions[index % 3]}`,
    icon: tier.icons[index % 3],
    currentThreshold: thresholds[index],
    nextThreshold: next,
    progress: next === null ? 100 : Math.round(((xp - thresholds[index]) / (next - thresholds[index])) * 100),
    nextTitle: next === null ? null : `${tiers[Math.floor((index + 1) / 3)].name} ${divisions[(index + 1) % 3]}`,
  };
}

export const rankCatalog = tiers.map((tier, tierIndex) => ({
  name: tier.name,
  icon: tier.icons[0],
  divisions: divisions.map((division, divisionIndex) => ({
    title: `${tier.name} ${division}`,
    icon: tier.icons[divisionIndex],
    threshold: thresholds[tierIndex * 3 + divisionIndex],
  })),
}));
