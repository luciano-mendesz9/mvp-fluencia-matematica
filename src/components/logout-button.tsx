"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { clearAllGames, hasPendingGame } from "@/lib/contra-o-tempo-storage";

export function LogoutButton({ className }: { className: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  return <><button type="button" className={className} disabled={busy} onClick={async () => {
    try { if ((await hasPendingGame() || Object.keys(localStorage).some(key => { if (!key.startsWith("vida-matematica:v1:")) return false; const progress = JSON.parse(localStorage.getItem(key) || "null"); const pending = Array.isArray(progress?.pending) ? progress.pending.length > 0 : !!progress?.pending; const unfinished = progress?.runs ? Object.entries(progress.runs).some(([stageId, run]) => (run as { beatIndex?: number }).beatIndex! > 0 && !progress?.completed?.some((item: { stageId: string }) => item.stageId === stageId)) : progress?.beatIndex > 0 && !progress?.completed?.some((item: { stageId: string }) => item.stageId === "feira-01"); return pending || unfinished; })) && !window.confirm("Há uma partida em andamento ou aguardando envio neste dispositivo. Sair apagará esse progresso. Deseja continuar?")) return; } catch { /* Armazenamento indisponível. */ }
    setBusy(true);
    setError(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
      if (!response.ok) throw new Error("Falha ao sair");
      await clearAllGames().catch(() => undefined);
      if ("caches" in window) await caches.delete("ct-shell-v1").catch(() => undefined);
      for (const key of Object.keys(localStorage)) if (key.startsWith("vida-matematica:v1:")) localStorage.removeItem(key);
      if ("caches" in window) await Promise.all([caches.delete("vida-shell-v1"), caches.delete("vida-shell-v2"), caches.delete("vida-shell-v3")]).catch(() => undefined);
      router.replace("/login"); router.refresh();
    } catch { setError(true); setBusy(false); }
  }}><Icon name="logout" size={18}/> {busy ? "Saindo..." : "Sair"}</button>{error && <small role="alert">Não foi possível sair. Tente novamente.</small>}</>;
}
