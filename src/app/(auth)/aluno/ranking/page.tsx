import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";
import { getStudentData } from "@/lib/student-data";

const podiumOrder = [1, 0, 2] as const;

export default async function RankingPage() {
  const { student, leaderboard } = await getStudentData();
  const hasScores = leaderboard.some(person => person.xp > 0);
  const list = hasScores ? leaderboard.slice(3) : leaderboard;
  return <div className="page-flow"><div className="page-heading"><div><span className="eyebrow">CADA PASSO CONTA</span><h1>Ranking da turma</h1><p>{student.className ? `${student.className} · ${student.school}` : "Você ainda não está vinculado a uma turma."}</p></div></div>
    {hasScores ? <section className="podium-section" aria-label="Pódio dos três primeiros alunos"><div className="podium-intro"><span className="eyebrow">DESTAQUES DA TURMA</span><h2>Nosso pódio <span aria-hidden="true">✦</span></h2><p>XP confirmado nas atividades.</p></div><div className="podium-stage">{podiumOrder.map(index => { const person = leaderboard[index]; if (!person) return null; const position = index + 1; return <div className={`podium-entry place-${position}`} key={person.id}><span className={`podium-medal medal-${position}`} aria-label={`${position}º lugar`}>{position}</span><div className="podium-avatar"><Avatar options={person.avatar} size={72}/></div><strong className="podium-name">{person.name}{person.self ? " (você)" : ""}</strong><span className="podium-xp">{person.xp.toLocaleString("pt-BR")} XP</span><div className="podium-plinth"><span>{position}º</span></div></div>; })}</div></section> : <div className="card-surface student-empty">Ainda não há XP confirmado nesta turma. O pódio aparecerá quando os jogos começarem a conceder pontos.</div>}
    <div className="ranking-banner"><div><span className="eyebrow">SUA POSIÇÃO</span><strong>{student.position ? `${student.position}º lugar` : "Sem turma"}</strong><p>Você tem {student.classXp.toLocaleString("pt-BR")} XP confirmado nesta turma.</p></div><span className="ranking-banner-star">✦</span></div>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">NOSSA TURMA</span><h2>Classificação {hasScores ? "restante" : "completa"}</h2></div><span className="ranking-count">{leaderboard.length} alunos</span></div><div className="ranking-list">{list.length ? list.map(person => <div className={`ranking-row ${person.self ? "is-self" : ""}`} key={person.id}><span className="ranking-position">{1 + leaderboard.filter(item => item.xp > person.xp).length}º</span><Avatar options={person.avatar} size={43} className="ranking-avatar-svg"/><span className="ranking-name">{person.name}{person.self && <small>Você</small>}</span><strong>{person.xp.toLocaleString("pt-BR")} XP</strong></div>) : <p className="student-empty">Nenhum aluno na turma.</p>}</div><p className="preview-note"><Icon name="sparkles" size={16}/> O ranking usa apenas XP registrado no servidor. Empates compartilham posição; a ordem entre empatados é alfabética.</p></section>
  </div>;
}
