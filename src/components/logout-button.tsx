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
    try { if (await hasPendingGame() && !window.confirm("Há uma partida em andamento ou aguardando envio neste dispositivo. Sair apagará esse progresso. Deseja continuar?")) return; } catch { /* Armazenamento indisponível. */ }
    setBusy(true);
    setError(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
      if (!response.ok) throw new Error("Falha ao sair");
      await clearAllGames().catch(() => undefined);
      if ("caches" in window) await caches.delete("ct-shell-v1").catch(() => undefined);
      router.replace("/login"); router.refresh();
    } catch { setError(true); setBusy(false); }
  }}><Icon name="logout" size={18}/> {busy ? "Saindo..." : "Sair"}</button>{error && <small role="alert">Não foi possível sair. Tente novamente.</small>}</>;
}
