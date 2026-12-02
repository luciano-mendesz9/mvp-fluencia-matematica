"use client";

import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { type AvatarOptions } from "@/lib/avatar-options";

export type { AvatarOptions } from "@/lib/avatar-options";

const AvatarContext = createContext<{ avatar: AvatarOptions; saveAvatar: (value: AvatarOptions) => void; saving: boolean; error: string | null } | null>(null);

export function AvatarProvider({ initialAvatar, children }: { initialAvatar: AvatarOptions; children: React.ReactNode }) {
  const [avatar, setAvatar] = useState(initialAvatar);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const changed = useRef(false);
  const version = useRef(0);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    if (!changed.current) return;
    const savedVersion = version.current;
    const timer = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        try {
          const response = await fetch("/api/student/avatar", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(avatar) });
          if (!response.ok) throw new Error("Não foi possível salvar o avatar.");
          if (version.current === savedVersion) setError(null);
        } catch (cause) {
          if (version.current === savedVersion) setError(cause instanceof Error ? cause.message : "Não foi possível salvar o avatar.");
        } finally { if (version.current === savedVersion) setSaving(false); }
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [avatar]);
  const saveAvatar = (value: AvatarOptions) => { changed.current = true; version.current += 1; setSaving(true); setError(null); setAvatar(value); };
  return <AvatarContext.Provider value={{ avatar, saveAvatar, saving, error }}>{children}</AvatarContext.Provider>;
}

export function useAvatar() {
  const context = useContext(AvatarContext);
  if (!context) throw new Error("AvatarProvider ausente.");
  return context;
}

export function Avatar({ options, size = 54, className = "" }: { options: AvatarOptions; size?: number; className?: string }) {
  const { skin, hair, hairColor, outfit, clothing, accessory, eyes, eyebrows, mouth } = options;
  const clipId = useId();
  return <svg className={className} width={size} height={size} viewBox="0 0 160 160" role="img" aria-label="Avatar personalizado">
    <defs><clipPath id={clipId}><circle cx="80" cy="80" r="78"/></clipPath></defs>
    <g clipPath={`url(#${clipId})`}>
      <circle cx="80" cy="80" r="80" fill="#e9e5ff"/>
      <circle cx="122" cy="33" r="35" fill="#f9f7ff" opacity=".5"/>
      {hair === "longo" && <path d="M38 70c-4-35 12-57 42-57s46 22 42 57l9 67H29Z" fill={hairColor}/>}
      {hair === "coque" && <circle cx="80" cy="25" r="20" fill={hairColor}/>}
      <path d="M67 98h26v28H67Z" fill={skin}/>
      <path d="M17 163c4-40 25-53 63-53s59 13 63 53" fill={outfit}/>
      {clothing === "moletom" && <><path d="M53 113c6 20 17 25 27 25s21-5 27-25" fill="none" stroke="#ffffff77" strokeWidth="3"/><path d="M74 129v19m12-19v19" stroke="white" strokeWidth="2" strokeLinecap="round"/><path d="M48 151h64" stroke="#ffffff55" strokeWidth="3"/></>}
      {clothing === "camiseta" && <><path d="M55 113 39 126l16 18 9-17M105 113l16 13-16 18-9-17" fill="#ffffff44"/><path d="M63 112q17 29 34 0" fill="none" stroke="white" strokeOpacity=".65" strokeWidth="4"/></>}
      {clothing === "jardineira" && <><path d="M54 123h52v42H54Z" fill="#344eae"/><path d="M54 125 63 111l9 4-7 25h30l-7-25 9-4 9 14" fill="#344eae"/><circle cx="65" cy="137" r="3" fill="#ffe29e"/><circle cx="95" cy="137" r="3" fill="#ffe29e"/></>}
      {clothing === "uniforme" && <><path d="M57 114q23 27 46 0" fill="white"/><path d="M78 118h4l4 22-6 10-6-10Z" fill="#f4bf62"/><path d="M42 149h76" stroke="white" strokeOpacity=".55" strokeWidth="3"/></>}
      <ellipse cx="80" cy="73" rx="40" ry="47" fill={skin}/>
      <ellipse cx="41" cy="78" rx="6" ry="10" fill={skin}/><ellipse cx="119" cy="78" rx="6" ry="10" fill={skin}/>
      {hair === "curto" && <path d="M41 64c-2-26 12-44 39-44s43 18 39 44c-8-2-14-10-16-19-14 12-35 16-62 19Z" fill={hairColor}/>}
      {hair === "cacheado" && <g fill={hairColor}><circle cx="46" cy="51" r="16"/><circle cx="56" cy="35" r="16"/><circle cx="75" cy="30" r="18"/><circle cx="96" cy="32" r="17"/><circle cx="113" cy="48" r="15"/><circle cx="44" cy="66" r="10"/><circle cx="116" cy="65" r="10"/></g>}
      {hair === "longo" && <path d="M41 60c0-31 14-42 39-42s40 13 39 42c-12-4-20-15-23-23-13 15-30 19-55 23Z" fill={hairColor}/>}
      {hair === "coque" && <path d="M41 61c0-29 13-42 39-42s39 13 39 42c-13-2-23-11-28-21-11 12-28 18-50 21Z" fill={hairColor}/>}
      {eyebrows === "suaves" && <path d="M60 68q8-5 16-1M84 67q8-4 16 1" fill="none" stroke="#302b3b" strokeWidth="3" strokeLinecap="round"/>}
      {eyebrows === "retas" && <path d="M60 67h16M84 67h16" fill="none" stroke="#302b3b" strokeWidth="3" strokeLinecap="round"/>}
      {eyebrows === "arqueadas" && <path d="M60 69q8-10 16 0M84 69q8-10 16 0" fill="none" stroke="#302b3b" strokeWidth="3" strokeLinecap="round"/>}
      {eyes === "redondos" && <><circle cx="68" cy="80" r="3.2" fill="#302b3b"/><circle cx="92" cy="80" r="3.2" fill="#302b3b"/></>}
      {eyes === "expressivos" && <><ellipse cx="68" cy="80" rx="5" ry="6" fill="white"/><ellipse cx="92" cy="80" rx="5" ry="6" fill="white"/><circle cx="69" cy="81" r="2.7" fill="#302b3b"/><circle cx="93" cy="81" r="2.7" fill="#302b3b"/><circle cx="70" cy="79" r="1" fill="white"/><circle cx="94" cy="79" r="1" fill="white"/></>}
      {eyes === "fechados" && <path d="M62 81q6 6 12 0M86 81q6 6 12 0" fill="none" stroke="#302b3b" strokeWidth="3" strokeLinecap="round"/>}
      {mouth === "sorriso" && <path d="M72 96q8 8 16 0" fill="none" stroke="#7e4545" strokeWidth="3" strokeLinecap="round"/>}
      {mouth === "aberta" && <><path d="M72 95q8 4 16 0 0 11-8 12-8-1-8-12Z" fill="#7e4545"/><path d="M75 97h10" stroke="white" strokeWidth="2" strokeLinecap="round"/></>}
      {mouth === "serena" && <path d="M73 99q7 2 14 0" fill="none" stroke="#7e4545" strokeWidth="3" strokeLinecap="round"/>}
      <ellipse cx="55" cy="88" rx="7" ry="4" fill="#ec8d90" opacity=".35"/><ellipse cx="105" cy="88" rx="7" ry="4" fill="#ec8d90" opacity=".35"/>
      {accessory === "óculos" && <g fill="none" stroke="#403b5b" strokeWidth="3"><circle cx="66" cy="80" r="12"/><circle cx="94" cy="80" r="12"/><path d="M78 80h4M53 76l-10-2M107 76l10-2"/></g>}
      {accessory === "boné" && <><path d="M42 57c4-31 21-38 40-38 25 0 37 18 39 38Z" fill="#525fd5"/><path d="M38 57h91q-4 9-22 9H54q-12 0-16-9Z" fill="#3e49b5"/></>}
      {accessory === "laço" && <><path d="M105 38 123 29l-2 20-16-8-16 8V29Z" fill="#ef87b8"/><circle cx="105" cy="39" r="6" fill="#d95d9d"/></>}
    </g>
  </svg>;
}

export function StudentAvatar({ size = 48, className = "" }: { size?: number; className?: string }) {
  const { avatar } = useAvatar();
  return <Avatar options={avatar} size={size} className={className}/>;
}
