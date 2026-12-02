"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newPassword !== confirmation) { setError("As novas senhas não coincidem."); return; }
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/change-password", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ currentPassword, newPassword }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? "Não foi possível alterar a senha."); return; }
      router.replace("/login"); router.refresh();
    } catch { setError("Não foi possível conectar ao servidor."); }
    finally { setBusy(false); }
  }
  return <main className="login-page"><div className="login-left"><div className="login-brand"><span className="brand-mark">✦</span><span className="brand-name">Fluência<span>Matemática</span></span></div><div className="login-form-wrap"><span className="eyebrow">PRIMEIRO ACESSO</span><h1>Crie sua senha.</h1><p>Por segurança, troque a senha inicial. Depois, entre novamente com a nova senha.</p><form className="login-form" onSubmit={submit}><label htmlFor="current">Senha atual</label><input id="current" type="password" autoComplete="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required/><label htmlFor="next">Nova senha (10 a 72 caracteres)</label><input id="next" type="password" autoComplete="new-password" minLength={10} maxLength={72} value={newPassword} onChange={e => setNewPassword(e.target.value)} required/><label htmlFor="confirm">Repita a nova senha</label><input id="confirm" type="password" autoComplete="new-password" value={confirmation} onChange={e => setConfirmation(e.target.value)} required/>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary login-submit" disabled={busy}>{busy ? "Salvando..." : "Salvar nova senha"}</button></form></div></div><div className="login-right"><div className="login-right-copy"><span>SEU ACESSO</span><h2>Pronto para começar.</h2></div></div></main>;
}
