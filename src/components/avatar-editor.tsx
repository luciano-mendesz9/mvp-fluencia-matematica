"use client";

import { Avatar, useAvatar } from "@/components/avatar";
import { avatarChoices, type AvatarOptions } from "@/lib/avatar-options";

const groups: { key: keyof AvatarOptions; title: string; swatches?: boolean }[] = [
  { key: "skin", title: "Tom de pele", swatches: true }, { key: "hair", title: "Estilo de cabelo" },
  { key: "hairColor", title: "Cor do cabelo", swatches: true }, { key: "eyes", title: "Olhos" },
  { key: "eyebrows", title: "Sobrancelhas" }, { key: "mouth", title: "Boca" },
  { key: "clothing", title: "Modelo de roupa" }, { key: "outfit", title: "Cor da roupa", swatches: true },
  { key: "accessory", title: "Acessório" },
];

export function AvatarEditor() {
  const { avatar, saveAvatar, saving, error } = useAvatar();
  return <section className="avatar-editor card-surface"><div className="section-heading"><div><span className="eyebrow">CRIE SEU PERSONAGEM</span><h2>Meu avatar</h2></div></div><div className="avatar-preview"><Avatar options={avatar} size={210}/><span role="status">{error ?? (saving ? "Salvando..." : "Suas escolhas são salvas na sua conta")}</span></div><div className="avatar-controls">{groups.map(group => <div className="control-group" key={group.key}><h3>{group.title}</h3><div className={group.swatches ? "swatch-row" : "choice-row"}>{avatarChoices[group.key].map((value, index) => <button type="button" key={value} className={group.swatches ? `swatch ${avatar[group.key] === value ? "selected" : ""}` : `choice ${avatar[group.key] === value ? "selected" : ""}`} style={group.swatches ? { backgroundColor: value } : undefined} aria-label={group.swatches ? `${group.title} ${index + 1}` : undefined} aria-pressed={avatar[group.key] === value} onClick={() => saveAvatar({ ...avatar, [group.key]: value })}>{group.swatches ? null : value}</button>)}</div></div>)}</div></section>;
}
