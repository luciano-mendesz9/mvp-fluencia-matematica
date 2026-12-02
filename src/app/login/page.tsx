"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import hero from "@/assets/hero-explorer.png";
import { Icon } from "@/components/icons";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!identifier.trim() || !password) { setError("Preencha seu código ou email e sua senha."); return; }
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ identifier, password }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? "Não foi possível entrar."); return; }
      router.replace(result.destination);
      router.refresh();
    } catch { setError("Não foi possível conectar ao servidor."); }
    finally { setBusy(false); }
  };
  return <main className="login-page"><div className="login-left"><div className="login-brand"><span className="brand-mark"><span>✦</span></span><span className="brand-name">Fluência<span>Matemática</span></span></div><div className="login-form-wrap"><span className="eyebrow">BEM-VINDO DE VOLTA</span><h1>Sua jornada começa aqui.</h1><p>Entre para descobrir, aprender e conquistar novos desafios.</p><form onSubmit={submit} className="login-form"><label htmlFor="identifier">Código de acesso ou email</label><input id="identifier" value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="ITA2026.0001 ou seu email" autoComplete="username"/><label htmlFor="password">Senha</label><div className="password-wrap"><input id="password" value={password} onChange={e=>setPassword(e.target.value)} type={showPassword ? "text" : "password"} placeholder="Digite sua senha" autoComplete="current-password"/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?"Ocultar senha":"Mostrar senha"}><Icon name={showPassword?"eyeOff":"eye"} size={19}/></button></div>{error && <p className="form-error" role="alert">{error}</p>}<button type="submit" disabled={busy} className="button button-primary login-submit">{busy ? "Entrando..." : "Entrar"} <Icon name="arrow" size={18}/></button></form><div className="login-help"><span>Esqueceu sua senha?</span><p>Peça ajuda ao professor ou à coordenação da sua escola.</p></div></div><span className="login-footer">© 2026 Fluência Matemática</span></div><div className="login-right"><span className="login-float star-one">✦</span><span className="login-float star-two">✧</span><div className="login-right-copy"><span>APRENDER PODE SER INCRÍVEL</span><h2>Explore a matemática no seu ritmo.</h2><p>Novas descobertas, jogos e conquistas esperam por você.</p></div><Image src={hero} alt="Estudante com estrela de conquista" className="login-hero" priority/></div></main>;
}
