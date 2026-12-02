export type AvatarOptions = { skin: string; hair: string; hairColor: string; outfit: string; clothing: string; accessory: string; eyes: string; eyebrows: string; mouth: string };

export const defaultAvatar: AvatarOptions = { skin: "#bd7b58", hair: "cacheado", hairColor: "#342422", outfit: "#6575e9", clothing: "moletom", accessory: "nenhum", eyes: "redondos", eyebrows: "suaves", mouth: "sorriso" };

export const avatarChoices: { [K in keyof AvatarOptions]: readonly string[] } = {
  skin: ["#f7caa9", "#e9ad82", "#bd7b58", "#8e553d", "#5e3c31"],
  hair: ["curto", "cacheado", "longo", "coque"],
  hairColor: ["#342422", "#76503a", "#161722", "#ba794a"],
  outfit: ["#6575e9", "#7a58ce", "#ed8d9e", "#2caaa2", "#e1a54c"],
  clothing: ["moletom", "camiseta", "jardineira", "uniforme"],
  accessory: ["nenhum", "óculos", "boné", "laço"],
  eyes: ["redondos", "expressivos", "fechados"],
  eyebrows: ["suaves", "retas", "arqueadas"],
  mouth: ["sorriso", "aberta", "serena"],
};

export function parseAvatar(value: unknown): AvatarOptions {
  if (!value || typeof value !== "object" || Array.isArray(value)) return defaultAvatar;
  const source = value as Record<string, unknown>;
  const avatar = { ...defaultAvatar };
  for (const key of Object.keys(defaultAvatar) as (keyof AvatarOptions)[]) {
    if (typeof source[key] === "string" && avatarChoices[key].includes(source[key])) avatar[key] = source[key];
  }
  return avatar;
}

export function isValidAvatar(value: unknown): value is AvatarOptions {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const source = value as Record<string, unknown>;
  return Object.keys(source).length === Object.keys(defaultAvatar).length &&
    (Object.keys(defaultAvatar) as (keyof AvatarOptions)[]).every(key => typeof source[key] === "string" && avatarChoices[key].includes(source[key]));
}
