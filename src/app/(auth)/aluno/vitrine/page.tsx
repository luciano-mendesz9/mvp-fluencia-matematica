import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { getStudentData } from "@/lib/student-data";
import { showcaseGames } from "@/lib/game-catalog";
import { roulettePath } from "@/lib/math-roulette";
import contra from "@/assets/minigame-banners/contra-o-tempo.png";
import tabuada from "@/assets/minigame-banners/tabuada-flash.png";
import corrida from "@/assets/minigame-banners/corrida-matematica.png";
import trilha from "@/assets/minigame-banners/trilha-das-fracoes.png";
import relampago from "@/assets/minigame-banners/desafio-relampago.png";
import formas from "@/assets/minigame-banners/caca-as-formas.png";

const banners = { "contra-o-tempo.png": contra, "tabuada-flash.png": tabuada, "corrida-matematica.png": corrida, "trilha-das-fracoes.png": trilha, "desafio-relampago.png": relampago, "caca-as-formas.png": formas };

export default async function VitrinePage() {
  const { activities } = await getStudentData();
  return <div className="page-flow"><div className="page-heading"><div><span className="eyebrow">ESCOLHA SUA AVENTURA</span><h1>Vitrine de Jogos</h1><p>Vida Matemática e Roleta Matemática estão sempre disponíveis. Os jogos de atividade aparecem quando sua turma tem uma atividade aberta.</p></div></div><Link href="/aluno/jogos/vida-matematica" className="vida-showcase"><div><span className="vida-showcase-badge">✦ JOGUE A QUALQUER MOMENTO</span><h2>Vida Matemática</h2><p>Entre em uma história do cotidiano, converse com personagens e resolva desafios de matemática. Jogue as fases disponíveis no seu ritmo.</p><span className="vida-showcase-cta">Explorar o mapa →</span></div><Image src="/games/vida-matematica/feira-cenario.webp" alt="Feira ilustrada, cenário da primeira fase de Vida Matemática" width={700} height={394}/></Link>
    <div className="games-grid">{showcaseGames.map(game => {
    const available = activities.filter(activity => activity.game === game.id && activity.state === "Aberta" && !activity.submissionStatus);
    const open = available.length > 0;
    return <article className={`game-card ${open ? "" : "locked"}`} key={game.id}><div className="game-illustration game-banner"><Image src={banners[game.bannerFileName]} alt={`Ilustração do jogo ${game.title}`} fill sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 33vw" className="game-banner-image"/>{!open && <span className="game-lock"><Icon name="lock" size={19}/></span>}</div><div className="game-card-body"><span className="eyebrow">MINIGAME</span><h2>{game.title}</h2><p>{game.description}</p>{open ? <><span className="activity-subtitle">{available.length} atividade{available.length === 1 ? "" : "s"} disponível{available.length === 1 ? "" : "is"}</span><Link href={available.length === 1 ? `/aluno/jogos/${game.id === "TABUADA_FLASH" ? "tabuada-flash" : "contra-o-tempo"}/${available[0].id}` : "/aluno/atividades"} className="button button-primary">{available.length === 1 ? "Jogar agora" : "Escolher atividade"} <Icon name="arrow" size={17}/></Link></> : <span className="locked-caption"><Icon name="lock" size={16}/> Nenhuma atividade aberta</span>}</div></article>;
  })}
    <article className="game-card">
      <div className="game-illustration game-banner game-banner--roulette">
        <Image src="/games/roleta-matematica/operador.webp" alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 33vw" className="game-banner-image" unoptimized/>
      </div>
      <div className="game-card-body">
        <span className="eyebrow">MINIGAME</span>
        <h2>Roleta Matemática</h2>
        <p>Gire duas roletas e resolva dez contas antes que o tempo acabe.</p>
        <span className="activity-subtitle">Sempre disponível</span>
        <Link href={roulettePath} className="button button-primary">Jogar agora <Icon name="arrow" size={17}/></Link>
      </div>
    </article>
    </div></div>;
}
