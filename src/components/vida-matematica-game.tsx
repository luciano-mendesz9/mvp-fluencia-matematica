"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { vidaSprite, vidaSpriteFiles, vidaStages, type VidaAnswer, type VidaBeat, type VidaCharacter, type VidaScene, type VidaSpeaker } from "@/lib/vida-matematica";

const art = "/games/vida-matematica/";
const gamePath = "/aluno/jogos/vida-matematica";
type Completion = { stageId: string; completedAt: string; character: VidaCharacter };
type Pending = { stageId: string; character: VidaCharacter; answers: VidaAnswer[] };
type Run = { beatIndex: number; answers: VidaAnswer[] };
type Save = { character: VidaCharacter | null; runs: Record<string, Run>; completed: Completion[]; pending: Pending[]; sound: boolean; soundChoice: boolean };
type View = "map" | "select" | "edit-character" | "intro" | "play" | "complete";
const empty: Save = { character: null, runs: {}, completed: [], pending: [], sound: true, soundChoice: false };
const initialRun = (): Run => ({ beatIndex: 0, answers: [] });
const isGamePath = (path: string) => path.replace(/\/$/, "") === gamePath;
function stopPlayers(...players: (HTMLAudioElement | null)[]) {
  for (const player of players) {
    if (!player) continue;
    player.pause();
    player.currentTime = 0;
  }
}
function load(key: string): Save {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return empty;
    const value = JSON.parse(raw);
    if (value.runs) return { ...empty, ...value, sound: value.soundChoice ? !!value.sound : true, soundChoice: !!value.soundChoice, pending: Array.isArray(value.pending) ? value.pending : value.pending ? [value.pending] : [] };
    return { character: value.character ?? null, sound: true, soundChoice: false, runs: { "feira-01": { beatIndex: value.beatIndex ?? 0, answers: value.answers ?? [] } }, completed: value.completed ?? [], pending: value.pending ? [value.pending] : [] };
  } catch { return empty; }
}
function nameOf(character: VidaCharacter | null) { return character === "fernanda" ? "Fernanda" : "Sousinha"; }
function speakerName(speaker: VidaSpeaker, character: VidaCharacter | null) {
  return speaker === "protagonista" ? nameOf(character) : speaker === "feirante" ? "Dona Rosa" : speaker === "dona-bia" ? "Dona Bia" : speaker === "professora-joana" ? "Professora Joana" : speaker === "seu-mauro" ? "Seu Mauro" : speaker === "dona-lina" ? "Dona Lina" : speaker === "lia" ? "Lia" : speaker === "ravi" ? "Ravi" : "Narrador";
}
function npcFile(speaker: VidaSpeaker, success: boolean, pose?: "falando" | "apontando" | "feliz") {
  if (speaker === "feirante") return "feirante.webp";
  if (speaker === "dona-bia") return `dona-bia-${success ? "feliz" : "falando"}.webp`;
  if (speaker === "professora-joana") return `professora-joana-${success ? "feliz" : "falando"}.webp`;
  if (speaker === "seu-mauro") return `seu-mauro-${success ? "feliz" : pose ?? "falando"}.webp`;
  if (speaker === "dona-lina") return `dona-lina-${success ? "feliz" : "falando"}.webp`;
  return null;
}
function itemFile(item?: string) {
  if (item === "macas" || item === "bananas" || item === "pao") return `${item}.webp`;
  if (item === "pao-queijo" || item === "caixa-entrega") return `${item}.webp`;
  if (item === "corda-rolo" || item === "muda" || item === "bandeirinha" || item === "pacote-lapis" || item === "caixa-entrega-escola" || item === "pizza-inteira") return `${item}.webp`;
  return null;
}
function sceneFor(stage: (typeof vidaStages)[number], beat: VidaBeat): VidaScene { return stage.scenes.find(scene => scene.id === beat.scene) ?? stage.scenes[0]; }
function BreadGroups({ challengeId, complete }: { challengeId: string; complete: boolean }) {
  if (challengeId !== "padaria-falta-um" && challengeId !== "padaria-distribuicao") return null;
  const isOven = challengeId === "padaria-falta-um";
  const counts = isOven ? [6, 6, complete ? 6 : 5] : [complete ? 6 : 0, complete ? 6 : 0, complete ? 6 : 0];
  return <div className="vida-trays" aria-label={isOven ? `Três formas com 6, 6 e ${counts[2]} pães prontos` : complete ? "Três mesas com seis pães em cada" : "Três mesas aguardando a divisão dos pães"}>
    {counts.map((count, index) => <div className={`vida-tray ${isOven ? "" : "vida-table"}`} key={index}>
      <strong>{isOven ? "Forma" : "Mesa"} {index + 1}</strong>
      <div>{Array.from({ length: count }, (_, bread) => <Image unoptimized key={bread} src={art + "pao-queijo.webp"} alt="" width={26} height={26} />)}{isOven && index === 2 && !complete && <span className="vida-bread-pending" aria-hidden="true">?</span>}{!isOven && !complete && <span className="vida-bread-pending" aria-hidden="true">?</span>}</div>
      <span>{isOven ? `${count} prontos` : complete ? `${count} pães` : "Aguardando"}</span>
    </div>)}
  </div>;
}
function GardenVisual({ id, complete }: { id: string; complete: boolean }) {
  if (id === "horta-formato") return <div className="vida-garden-visual" role="img" aria-label="Desenho com quatro lados retos: dois de 5 metros e dois de 3 metros"><div className={`vida-garden-shape ${complete ? "is-complete" : ""}`}><span>5 m</span><span>3 m</span></div></div>;
  if (id === "horta-contorno" || id === "horta-espaco") return <div className="vida-garden-visual" role="img" aria-label={id === "horta-contorno" ? "Canteiro de cinco metros por três metros; observe o contorno" : "Canteiro com três linhas de cinco quadrados de um metro quadrado"}><div className={`vida-garden-grid ${complete ? id === "horta-contorno" ? "is-border" : "is-filled" : ""}`}>{Array.from({ length: 15 }, (_, index) => <i key={index}/>)}</div><span className="vida-garden-measure">5 m × 3 m</span></div>;
  if (id === "horta-corda-compra") return <div className="vida-garden-visual" aria-label={complete ? "Quatro rolos de quatro metros, vinte e oito reais no total" : "Cada rolo tem quatro metros e custa sete reais"}><div className="vida-garden-items">{Array.from({ length: complete ? 4 : 1 }, (_, index) => <Image unoptimized key={index} src={art + "corda-rolo.webp"} alt="" width={64} height={64}/>)}</div><strong>{complete ? "4 rolos · 16 m · R$ 28" : "1 rolo · 4 m · R$ 7"}</strong></div>;
  if (id === "horta-bandeirinhas") return <div className="vida-garden-visual" aria-label={complete ? "Três folhas quadradas rendem seis bandeirinhas triangulares" : "Uma folha quadrada cortada na diagonal rende dois triângulos"}><div className="vida-garden-items">{Array.from({ length: complete ? 3 : 1 }, (_, index) => <span className="vida-paper-square" key={index}/>)}</div><span>↓</span><div className="vida-garden-items">{Array.from({ length: complete ? 6 : 2 }, (_, index) => <Image unoptimized key={index} src={art + "bandeirinha.webp"} alt="" width={48} height={48}/>)}</div></div>;
  if (id === "horta-fileiras") return <div className="vida-garden-visual vida-garden-rows" aria-label={complete ? "Três fileiras com cinco mudas em cada" : "Quinze mudas para distribuir igualmente em três fileiras"}>{Array.from({ length: 3 }, (_, row) => <div className="vida-garden-row" key={row}><strong>Fileira {row + 1}</strong><div>{complete ? Array.from({ length: 5 }, (_, index) => <Image unoptimized key={index} src={art + "muda.webp"} alt="" width={36} height={36} style={{ animationDelay: `${row * .42 + index * .07}s` }}/>) : <span>?</span>}</div></div>)}</div>;
  return null;
}
function ShoppingVisual({ id, complete }: { id: string; complete: boolean }) {
  if (!id.startsWith("compra-")) return null;
  if (id === "compra-divisao-equipes") return <div className="vida-shopping vida-shopping-teams" aria-label={complete ? "Quatro equipes com três lápis cada" : "Doze lápis para dividir entre quatro equipes"}>
    <div className="vida-shopping-heading"><span>📦 Entrega recebida</span><strong>12 lápis · 4 equipes</strong></div>
    <div className="vida-shopping-team-grid">{Array.from({ length: 4 }, (_, index) => <div className="vida-shopping-team" key={index}><strong>Equipe {index + 1}</strong><span>{complete ? "✏️ ✏️ ✏️" : "? lápis"}</span></div>)}</div>
  </div>;
  const quantity = id === "compra-lapis-total";
  const price = id === "compra-preco-total";
  const negative = id === "compra-saldo-negativo";
  const missing = id === "compra-valor-faltante";
  const final = id === "compra-saldo-final";
  return <div className={`vida-shopping ${negative || missing ? "vida-shopping-blocked" : ""}`} aria-label="Resumo da loja online simulada">
    <div className="vida-shopping-heading"><span>🛒 Loja de faz de conta</span><strong>{quantity || price ? "Carrinho" : final ? "Crédito autorizado" : "Pagamento bloqueado"}</strong></div>
    <div className="vida-shopping-packs" aria-label="Três pacotes com quatro lápis cada">{Array.from({ length: 3 }, (_, index) => <div key={index}><Image unoptimized src={art + "pacote-lapis.webp"} alt="" width={58} height={48}/><small>Pacote {index + 1}</small></div>)}</div>
    <div className="vida-shopping-receipt">
      <span>{quantity ? "3 × 4 lápis" : price ? "3 × R$ 12" : negative ? "R$ 20 − R$ 36" : missing ? "R$ 36 − R$ 20" : "R$ 40 − R$ 36"}</span>
      <strong className={negative && complete ? "is-negative" : ""}>{complete ? quantity ? "12 lápis" : price ? "R$ 36" : negative ? "−R$ 16" : missing ? "R$ 16" : "R$ 4" : "?"}</strong>
    </div>
    {(negative || missing) && <div className="vida-shopping-warning" role="note">Saldo R$ 20 <span>↘</span> Pedido R$ 36 · compra ainda não realizada</div>}
    {final && <div className="vida-shopping-credit">Professora Joana autorizou +R$ 20 · novo saldo R$ 40</div>}
  </div>;
}
function PizzaVisual({ id, complete }: { id: string; complete: boolean }) {
  if (!id.startsWith("pizza-")) return null;
  if (id === "pizza-divisao-conta") return <div className="vida-pizza-visual vida-pizza-bill"><strong>Conta da mesa · 2 × R$ 36 = R$ 72</strong><div>{["Você", "Lia", "Ravi"].map(person => <span key={person}>{person}<b>{complete ? "R$ 24" : "R$ ?"}</b></span>)}</div></div>;
  if (id === "pizza-divisao-fatias") return <div className="vida-pizza-visual vida-pizza-plates" aria-label={complete ? "Três pratos com quatro fatias cada" : "Doze fatias para repartir em três pratos iguais"}><strong>12 fatias · 3 amigos</strong><div>{["Você", "Lia", "Ravi"].map(person => <span key={person}>🍽️ {person}<b>{complete ? "🍕 × 4" : "? fatias"}</b></span>)}</div></div>;
  const twoPizzas = id === "pizza-total-fatias" || id === "pizza-fracao-pedido";
  const selected = complete ? id === "pizza-metade" ? 3 : id === "pizza-terco" ? 2 : id === "pizza-fracao-pedido" ? 4 : 0 : 0;
  const pizza = (index: number) => {
    const wedges = Array.from({ length: 6 }, (_, slice) => {
      const start = slice * 60;
      const color = index === 0 && slice < selected ? "#57bb86" : slice % 2 ? "#f6a54f" : "#ffca72";
      return `${color} ${start}deg ${start + 58}deg, #fff8e7 ${start + 58}deg ${start + 60}deg`;
    }).join(", ");
    return <div key={index} className="vida-pizza-pie" style={{ background: `conic-gradient(${wedges})` }} aria-label={`Pizza ${index + 1}, seis fatias iguais${index === 0 && selected ? `, ${selected} destacadas` : ""}`}/>;
  };
  return <div className="vida-pizza-visual" role="group" aria-label={twoPizzas ? "Duas pizzas com seis fatias cada" : "Uma pizza com seis fatias iguais"}><div className="vida-pizza-pies">{Array.from({ length: twoPizzas ? 2 : 1 }, (_, index) => pizza(index))}</div><strong>{id === "pizza-metade" ? complete ? "3/6 = 1/2" : "Metade de 6 fatias = ?" : id === "pizza-terco" ? complete ? "2/6 = 1/3" : "2 de 6 fatias = ?" : id === "pizza-fracao-pedido" ? complete ? "4/12 = 1/3" : "4 de 12 fatias = ?" : complete ? "6 + 6 = 12 fatias" : "6 + 6 = ?"}</strong></div>;
}
const allAssets = ["feira-cenario.webp", "keven-lista.webp", "fernanda-lista.webp", "feirante.webp", "macas.webp", "bananas.webp", "pao.webp", "padaria-fachada.webp", "padaria-forno.webp", "padaria-caixa.webp", "clube-leitura.webp", "dona-bia-falando.webp", "dona-bia-feliz.webp", "professora-joana-falando.webp", "professora-joana-feliz.webp", "pao-queijo.webp", "caixa-entrega.webp", "horta-sala-projetos.webp", "horta-praca-vazia.webp", "horta-loja-jardinagem.webp", "horta-oficina-cartazes.webp", "horta-praca-pronta.webp", "seu-mauro-falando.webp", "seu-mauro-apontando.webp", "seu-mauro-feliz.webp", "dona-lina-falando.webp", "dona-lina-feliz.webp", "corda-rolo.webp", "muda.webp", "bandeirinha.webp", "compra-sala-aula.webp", "compra-sala-informatica.webp", "compra-caixa-digital.webp", "compra-mesa-professora.webp", "compra-entrega-sala.webp", "pacote-lapis.webp", "caixa-entrega-escola.webp", "pizzaria-fachada.webp", "pizzaria-cardapio.webp", "pizzaria-mesa.webp", "pizzaria-caixa.webp", "pizza-inteira.webp", "lia-falando.webp", "lia-feliz.webp", "ravi-falando.webp", "ravi-feliz.webp", "trilha-instrumental.mp3", "efeito-vitoria.mp3", ...vidaSpriteFiles];

export function VidaMatematicaGame({ studentId, firstName }: { studentId: string; firstName: string }) {
  const key = `vida-matematica:v1:${studentId}`;
  const [save, setSave] = useState<Save>(empty);
  const [ready, setReady] = useState(false);
  const [stageId, setStageId] = useState(vidaStages[0].id);
  const [view, setView] = useState<View>("map");
  const [finishCharacter, setFinishCharacter] = useState<VidaCharacter | null>(null);
  const [mapLayout, setMapLayout] = useState<"list" | "grid">("list");
  const [feedback, setFeedback] = useState<"wrong" | "correct" | null>(null);
  const [reactionTick, setReactionTick] = useState(0);
  const [transition, setTransition] = useState<VidaScene | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [online, setOnline] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [missionAudioEnded, setMissionAudioEnded] = useState(false);
  const onGameRoute = isGamePath(usePathname());
  const startedAt = useRef(0);
  const effects = useRef<AudioContext | null>(null);
  const music = useRef<HTMLAudioElement | null>(null);
  const victory = useRef<HTMLAudioElement | null>(null);
  const attemptedSync = useRef("");
  const timers = useRef<number[]>([]);
  const stage = vidaStages.find(item => item.id === stageId) ?? vidaStages[0];
  const run = save.runs[stage.id] ?? initialRun();
  const beat = stage.beats[Math.min(run.beatIndex, stage.beats.length - 1)];
  const scene = sceneFor(stage, beat);
  const pose = feedback === "correct" ? "comemorando" : feedback === "wrong" ? "confuso" : beat.pose;
  const completion = save.completed.find(item => item.stageId === stage.id);
  const stagePending = save.pending.find(item => item.stageId === stage.id);
  const completedCount = vidaStages.filter(item => save.completed.some(completion => completion.stageId === item.id)).length;

  useEffect(() => {
    const loadTimer = window.setTimeout(() => { setSave(load(key)); setReady(true); setOnline(navigator.onLine); }, 0);
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update); window.addEventListener("offline", update);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw-vida-matematica.js", { scope: gamePath }).then(async reg => {
        const worker = reg.active ?? reg.waiting ?? reg.installing;
        if (worker && worker.state !== "activated") await new Promise<void>((resolve, reject) => {
          worker.addEventListener("statechange", () => {
            if (worker.state === "activated") resolve();
            if (worker.state === "redundant") reject(new Error("Service worker substituído."));
          });
        });
        const urls = [location.pathname, ...allAssets.map(file => art + file), ...performance.getEntriesByType("resource").map(entry => new URL(entry.name).pathname).filter(path => path.startsWith("/_next/static/"))];
        reg.active?.postMessage({ type: "CACHE_VIDA", urls });
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const old of registrations) if (old !== reg && old.scope === new URL("/", location.href).href && old.active?.scriptURL.endsWith("/sw-vida-matematica.js")) await old.unregister();
      }).catch(() => undefined);
    }
    const scheduled = timers.current;
    return () => { window.clearTimeout(loadTimer); window.removeEventListener("online", update); window.removeEventListener("offline", update); scheduled.forEach(window.clearTimeout); };
  }, [key]);
  useEffect(() => { if (ready) localStorage.setItem(key, JSON.stringify(save)); }, [key, ready, save]);
  useEffect(() => { startedAt.current = performance.now(); }, [stage.id, run.beatIndex]);
  const closeEffects = useCallback(() => {
    const context = effects.current;
    effects.current = null;
    if (context) void context.close().catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const players = [music.current, victory.current];
    const stop = () => { stopPlayers(...players); closeEffects(); };
    if (!onGameRoute) stop();
    window.addEventListener("pagehide", stop);
    return () => { window.removeEventListener("pagehide", stop); stop(); };
  }, [ready, onGameRoute, closeEffects]);
  useEffect(() => {
    const player = music.current;
    if (!player) return;
    player.volume = 0.38;
    if (onGameRoute && save.sound && !missionAudioEnded) void player.play().catch(() => undefined);
    else player.pause();
  }, [ready, onGameRoute, save.sound, missionAudioEnded]);

  const sync = useCallback(async (pending: Pending) => {
    setBusy(true);
    try {
      const response = await fetch("/api/student/games/vida-matematica", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(pending) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Não foi possível enviar.");
      setSave(current => ({ ...current, pending: current.pending.filter(item => item.stageId !== pending.stageId), completed: current.completed.map(item => item.stageId === pending.stageId ? { ...item, completedAt: result.completedAt } : item) }));
      setNotice("Missão confirmada! Seu progresso e XP foram salvos.");
    } catch (error) { setNotice(navigator.onLine ? (error instanceof Error ? error.message : "Falha ao enviar.") : "Partida guardada neste aparelho. Enviaremos quando a conexão voltar."); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => {
    if (!online) { attemptedSync.current = ""; return; }
    if (!ready || !save.pending.length || busy) return;
    const pending = save.pending[0];
    const signature = JSON.stringify(pending);
    if (attemptedSync.current === signature) return;
    attemptedSync.current = signature;
    void sync(pending);
  }, [ready, online, save.pending, busy, sync]);
  useEffect(() => {
    if (!ready || !online) return;
    fetch("/api/student/games/vida-matematica", { credentials: "same-origin", cache: "no-store" }).then(async response => {
      if (!response.ok) return;
      const remote = await response.json() as { completed: Completion[]; character: VidaCharacter | null };
      setSave(current => {
        const pendingIds = new Set(current.pending.map(item => item.stageId));
        const resetByServer = remote.completed.length === 0 && current.completed.length > 0 && pendingIds.size === 0;
        return {
          ...current,
          character: current.character ?? remote.character,
          runs: resetByServer ? {} : current.runs,
          completed: [...remote.completed, ...current.completed.filter(local => pendingIds.has(local.stageId) && !remote.completed.some(server => server.stageId === local.stageId))],
        };
      });
    }).catch(() => undefined);
  }, [ready, online]);

  function tone(frequency: number, duration = 0.13, volume = 0.09) {
    if (!save.sound || !isGamePath(window.location.pathname)) return;
    try {
      const context = effects.current ?? new AudioContext(); effects.current = context; void context.resume();
      const oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.type = "sine"; oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, context.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
      oscillator.connect(gain).connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + duration);
    } catch { /* Áudio é opcional. */ }
  }
  function resumeMusic(showError = false) {
    const player = music.current;
    if (!player || !isGamePath(window.location.pathname)) return;
    player.muted = false;
    player.volume = 0.38;
    if (player.error) player.load();
    void player.play().catch(() => { if (showError) setNotice("A música não iniciou. Toque em ‘Tocar música’ para tentar novamente."); });
  }
  function stopVictory() {
    if (!victory.current) return;
    victory.current.pause();
    victory.current.currentTime = 0;
  }
  function soundToggle() {
    if (missionAudioEnded) {
      if (save.sound) stopVictory();
      setSave(current => ({ ...current, sound: !current.sound, soundChoice: true }));
      return;
    }
    if (save.sound && music.current?.paused) { resumeMusic(true); return; }
    if (save.sound) { music.current?.pause(); setSave(current => ({ ...current, sound: false, soundChoice: true })); return; }
    try { const context = effects.current ?? new AudioContext(); effects.current = context; void context.resume(); } catch { /* Efeitos são opcionais. */ }
    resumeMusic(true);
    setSave(current => ({ ...current, sound: true, soundChoice: true }));
  }
  function travel(destination: VidaScene, arrive: () => void) {
    setTransition(destination);
    tone(480, 0.18, 0.05);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timers.current.push(window.setTimeout(arrive, reduced ? 100 : 650));
    timers.current.push(window.setTimeout(() => setTransition(null), reduced ? 300 : 2000));
  }
  function openStage(id: string) {
    const chosen = vidaStages.find(item => item.id === id);
    if (!chosen) return;
    stopVictory();
    const previousCompletion = save.completed.find(item => item.stageId === id);
    const completed = !!previousCompletion;
    setFinishCharacter(previousCompletion?.character ?? null);
    setStageId(id); setFeedback(null); setMissionAudioEnded(completed);
    if (!completed) { tone(620); if (save.sound) resumeMusic(true); }
    setView(completed ? "complete" : save.character ? "intro" : "select");
  }
  function choose(character: VidaCharacter) {
    setSave(current => ({ ...current, character }));
    setView(view === "edit-character" ? "map" : "intro");
  }
  function updateRun(change: (previous: Run) => Run) {
    setSave(current => ({ ...current, runs: { ...current.runs, [stage.id]: change(current.runs[stage.id] ?? initialRun()) } }));
  }
  function startStage() { if (save.sound) resumeMusic(true); travel(sceneFor(stage, beat), () => setView("play")); }
  function next() {
    setFeedback(null);
    if (run.beatIndex === stage.beats.length - 1) {
      setFinishCharacter(save.character);
      music.current?.pause();
      if (music.current) music.current.currentTime = 0;
      setMissionAudioEnded(true);
      if (save.sound && victory.current && isGamePath(window.location.pathname)) {
        stopVictory();
        void victory.current.play().catch(() => setNotice("Não foi possível tocar o som de conclusão."));
      }
      if (!completion) {
        const character = save.character!;
        const pending = { stageId: stage.id, character, answers: run.answers };
        setSave(current => ({ ...current, pending: [...current.pending.filter(item => item.stageId !== stage.id), pending], completed: [...current.completed, { stageId: stage.id, character, completedAt: new Date().toISOString() }] }));
      }
      setView("complete"); return;
    }
    tone(560);
    const nextIndex = run.beatIndex + 1;
    const destination = sceneFor(stage, stage.beats[nextIndex]);
    const advance = () => updateRun(previous => ({ ...previous, beatIndex: nextIndex }));
    if (destination.id !== scene.id) travel(destination, advance);
    else advance();
  }
  function answer(choice: number, timestamp: number) {
    if (beat.type !== "challenge" || feedback === "correct") return;
    const elapsedMs = Math.min(3600000, Math.max(0, Math.round(timestamp - startedAt.current)));
    updateRun(previous => ({ ...previous, answers: [...previous.answers, { challengeId: beat.id, choice, elapsedMs }] }));
    setReactionTick(current => current + 1);
    if (choice === beat.correct) { setFeedback("correct"); tone(660, 0.17); timers.current.push(window.setTimeout(() => tone(880, 0.18), 110), window.setTimeout(() => tone(1100, 0.25), 230)); }
    else { setFeedback("wrong"); tone(260, 0.17); timers.current.push(window.setTimeout(() => tone(195, 0.23), 95)); }
    startedAt.current = timestamp;
  }
  function replay() { stopVictory(); setFeedback(null); updateRun(() => initialRun()); setMissionAudioEnded(false); if (save.sound) resumeMusic(true); setView("intro"); }

  if (!ready) return <main className="vida-loading">Preparando sua aventura...</main>;
  const npc = npcFile(beat.speaker, feedback === "correct" || beat.pose === "feliz", beat.npcPose);
  const object = beat.type === "challenge" ? itemFile(beat.item) : null;
  return <main className="vida-app">
    <audio ref={music} src={art+"trilha-instrumental.mp3"} loop preload="auto" onPlay={() => setMusicPlaying(true)} onPause={() => setMusicPlaying(false)} onError={() => { setMusicPlaying(false); setNotice("Não foi possível carregar a trilha. Verifique a conexão e toque em ‘Tocar música’."); }}/>
    <audio ref={victory} src={art+"efeito-vitoria.mp3"} preload="auto" onEnded={() => { if (victory.current) { victory.current.pause(); victory.current.currentTime = 0; } }} onError={() => setNotice("Não foi possível carregar o som de conclusão.")}/>
    <header className="vida-header"><Link href="/aluno" className="vida-back" onNavigate={() => { stopPlayers(music.current, victory.current); closeEffects(); }}>← Voltar</Link><span className="vida-logo">✦ Vida <b>Matemática</b></span><div className="vida-controls"><span className={`vida-online ${online ? "" : "offline"}`}>{online ? "● Online" : "● Offline"}</span><button type="button" onClick={soundToggle} aria-label={missionAudioEnded ? save.sound ? "Silenciar efeito de conclusão" : "Ativar som para a próxima missão" : save.sound ? musicPlaying ? "Desligar música e efeitos" : "Tocar música" : "Ligar música e efeitos"}>{missionAudioEnded ? save.sound ? "♫ Silenciar" : "♪ Som desligado" : save.sound ? musicPlaying ? "♫ Som ligado" : "♪ Tocar música" : "♪ Ligar som"}</button></div></header>
    {view === "map" && <section className="vida-map vida-map-redesign">
      <div className="vida-map-head">
        <span className="vida-pill">AVENTURA DO COTIDIANO</span>
        <h1>Olá, {firstName}! Escolha sua missão.</h1>
        <p>As fases estão disponíveis para sua apresentação. Jogue na ordem que preferir.</p>
        <span className="vida-map-headline" aria-hidden="true"/>
      </div>
      <div className="vida-map-layout">
        <aside className="vida-journey" aria-label="Sua jornada no Vida Matemática">
          <span className="vida-journey-trophy" aria-hidden="true">🏆</span>
          <h2>Sua jornada</h2>
          <div className="vida-journey-progress"><span aria-hidden="true">▥</span><strong>{completedCount} de {vidaStages.length} fases<br/>concluídas</strong></div>
          <div className="vida-map-character">
            {save.character && <Image unoptimized src={art + save.character + "-lista.webp"} alt="" width={36} height={48}/>}
            <div><span>Personagem</span><strong>{save.character ? nameOf(save.character) : "Sousinha ou Fernanda"}</strong>
              <button type="button" onClick={() => setView("edit-character")}>{save.character ? "Trocar personagem" : "Escolher personagem"}</button>
            </div>
          </div>
          <ul>
            <li><span aria-hidden="true">⭐</span>Pratique a matemática no dia a dia</li>
            <li><span aria-hidden="true">🎯</span>Resolva desafios reais e divertidos</li>
            <li><span aria-hidden="true">🎮</span>Avance pelas fases no seu ritmo</li>
          </ul>
        </aside>
        <div className="vida-missions">
          <div className="vida-missions-heading"><h2><span aria-hidden="true">🗺️</span> Fases da Aventura</h2><div className="vida-layout-switch" role="group" aria-label="Visualização das fases"><button type="button" aria-label="Exibir em grade" aria-pressed={mapLayout === "grid"} className={mapLayout === "grid" ? "active" : ""} onClick={() => setMapLayout("grid")}>▦</button><button type="button" aria-label="Exibir em lista" aria-pressed={mapLayout === "list"} className={mapLayout === "list" ? "active" : ""} onClick={() => setMapLayout("list")}>☷</button></div></div>
          <div className={`vida-stage-list vida-stage-list-${mapLayout}`}>{vidaStages.map((item, index) => {
            const completed = save.completed.some(completion => completion.stageId === item.id);
            const inProgress = (save.runs[item.id]?.beatIndex ?? 0) > 0 && !completed;
            return <article className="vida-stage-card" key={item.id}>
              <div className={`vida-stage-thumb ${completed ? "" : "is-pending"}`}><Image unoptimized src={art + item.scenes[0].background} alt={`Cenário de ${item.title}`} fill sizes="(max-width: 700px) 100vw, 300px"/></div>
              <div className="vida-stage-info"><span className="vida-pill">FASE {index + 1} · {item.location.toUpperCase()}</span><h3>{item.title}</h3><p>{item.description}</p><div className="vida-stage-meta"><span>◷ &nbsp;Cerca de 3 a 5 minutos</span><span>🏅 &nbsp;{item.badge}</span></div></div>
              <div className="vida-stage-action"><span className={`vida-stage-status ${completed ? "is-complete" : inProgress ? "in-progress" : ""}`} aria-label={completed ? "Concluída" : inProgress ? "Em andamento" : "Disponível"}>{completed ? "✓" : ""}</span><button className="vida-primary" type="button" onClick={() => openStage(item.id)}><span aria-hidden="true">▶</span> {completed ? "Rever" : inProgress ? "Continuar" : "Jogar"}</button></div>
            </article>;
          })}</div>
          {save.pending.length > 0 && <button className="vida-sync" disabled={busy || !online} onClick={() => void sync(save.pending[0])}>{busy ? "Enviando..." : `Enviar ${save.pending.length} missão(ões) pendente(s)`}</button>}
        </div>
      </div>
    </section>}
    {(view === "select" || view === "edit-character") && <section className="vida-select">
      <span className="vida-pill">PERSONAGEM DA AVENTURA</span>
      <h1>Com quem você quer viver esta história?</h1>
      <p>O personagem escolhido aparece nas próximas partidas.</p>
      <div className="vida-character-grid">{(["keven", "fernanda"] as const).map(character =>
        <button key={character} type="button" className="vida-character" onClick={() => choose(character)}>
          <Image unoptimized src={art + character + "-lista.webp"} alt="" width={230} height={340}/>
          <strong>{nameOf(character)}</strong><span>{save.character === character ? "Personagem atual" : "Escolher personagem →"}</span>
        </button>)}</div>
      <button className="vida-sync" type="button" onClick={() => setView("map")}>Voltar ao mapa</button>
    </section>}
    {view === "intro" && <section className="vida-intro"><div className="vida-intro-art"><Image unoptimized src={art+stage.scenes[0].background} alt={`Cenário inicial de ${stage.title}`} fill sizes="100vw"/></div><div className="vida-intro-copy"><span className="vida-pill">DESAFIO DE HOJE · FASE {vidaStages.indexOf(stage) + 1}</span><h1>{stage.title}</h1><p>{stage.description}</p><div className="vida-intro-facts"><span>📍 {stage.location}</span><span>🎒 {nameOf(save.character)}</span><span>🏅 {stage.badge}</span></div><button className="vida-primary" onClick={startStage}>Entrar na história →</button></div></section>}
    {view === "play" && <section className="vida-play"><div className="vida-progress"><span>FASE {vidaStages.indexOf(stage) + 1} · {scene.title}</span><span>{Math.round((run.beatIndex + 1) / stage.beats.length * 100)}%</span></div><div className="vida-progress-track"><span style={{ width: `${(run.beatIndex + 1) / stage.beats.length * 100}%` }}/></div><div key={`${stage.id}-${run.beatIndex}-${reactionTick}`} className={`vida-scene ${feedback === "wrong" ? "vida-scene-error" : ""}`}><Image unoptimized className="vida-bg" src={art+scene.background} alt={`Cenário: ${scene.title}`} fill priority sizes="100vw"/><Image unoptimized key={pose} className="vida-hero-sprite" src={vidaSprite(save.character ?? "keven", pose)} alt={`${nameOf(save.character)} ${pose}`} width={350} height={525}/>{stage.id === "pizzaria-05" && <><Image unoptimized className="vida-pizza-friend vida-pizza-lia" src={art + `lia-${feedback === "correct" || beat.speaker === "lia" && beat.pose === "feliz" ? "feliz" : "falando"}.webp`} alt="Lia" width={300} height={450}/><Image unoptimized className="vida-pizza-friend vida-pizza-ravi" src={art + `ravi-${feedback === "correct" || beat.speaker === "ravi" && beat.pose === "feliz" ? "feliz" : "falando"}.webp`} alt="Ravi" width={300} height={450}/></>}{npc && <Image unoptimized className="vida-npc-sprite" src={art+npc} alt={speakerName(beat.speaker, save.character)} width={300} height={450}/>}<div className="vida-scene-label">{scene.title}</div>{feedback === "correct" && <div className="vida-confetti-burst" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * .055}s`, backgroundColor: ["#ffd55a", "#f57f55", "#61cf93", "#80b8ff", "#e28dff"][i % 5] }}/>)}</div>}</div><div key={`${stage.id}-${run.beatIndex}`} className="vida-dialogue"><div className="vida-speaker">{speakerName(beat.speaker, save.character)}</div><p>{beat.text.replaceAll("{personagem}", nameOf(save.character))}</p>{beat.type === "challenge" && <BreadGroups challengeId={beat.id} complete={feedback === "correct"}/>}{beat.type === "challenge" && <GardenVisual id={beat.id} complete={feedback === "correct"}/>}{beat.type === "challenge" && <ShoppingVisual id={beat.id} complete={feedback === "correct"}/>}{beat.type === "challenge" && <PizzaVisual id={beat.id} complete={feedback === "correct"}/>}{beat.facts && <div className="vida-facts" aria-label="Informações da cena">{beat.facts.map(fact => <span key={fact}>{fact}</span>)}</div>}{beat.type === "challenge" && <div className="vida-challenge"><div className="vida-challenge-title">{object && <Image unoptimized src={art+object} alt="" width={70} height={70}/>}<strong>{beat.prompt}</strong></div><div className="vida-choices">{beat.options.map((option, index) => <button key={index} type="button" onClick={event => answer(index, event.timeStamp)} disabled={feedback === "correct"} className={feedback === "correct" && index === beat.correct ? "is-correct" : ""}>{option}</button>)}</div>{feedback === "wrong" && <p className="vida-hint" role="status">💡 {beat.hint} Tente novamente.</p>}{feedback === "correct" && <p className="vida-correct" role="status">✓ {beat.explanation}</p>}</div>}{(beat.type === "dialogue" || feedback === "correct") && <button className="vida-primary vida-next" onClick={next}>{run.beatIndex === stage.beats.length - 1 ? "Concluir missão" : "Continuar"} →</button>}</div></section>}
    {view === "complete" && <section className="vida-finish"><div className="vida-confetti" aria-hidden="true">✦ ✧ ✦ ✧ ✦</div><span className="vida-medal">🏅</span><span className="vida-pill">FASE CONCLUÍDA</span><h1>Missão cumprida, {nameOf(finishCharacter ?? save.character)}!</h1><p>{stage.summary}</p><strong>{stage.badge}</strong><p className="vida-save-state">{stagePending ? "Seu progresso está guardado neste aparelho e aguarda envio." : `Progresso confirmado. +${stage.xp} XP!`}</p>{stagePending && <button className="vida-sync" disabled={busy || !online} onClick={() => void sync(stagePending)}>{busy ? "Enviando..." : online ? "Enviar agora" : "Conecte-se para enviar"}</button>}<button className="vida-primary" onClick={() => setView("map")}>Voltar ao mapa →</button>{!stagePending && <button className="vida-sync" onClick={replay}>Jogar novamente</button>}</section>}
    {transition && <div className="vida-travel" role="status" aria-live="polite"><div className="vida-travel-curtain"/><div className="vida-travel-card"><span>✦ PRÓXIMA CENA ✦</span><h2>{transition.title}</h2><p>{transition.subtitle}</p><div className="vida-travel-line"/></div></div>}
    {notice && <div className="vida-toast" role="status" onClick={() => setNotice("")}>{notice} ×</div>}
  </main>;
}
