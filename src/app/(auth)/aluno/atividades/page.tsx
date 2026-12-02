import { Icon } from "@/components/icons";
import { getStudentData } from "@/lib/student-data";
import { gameTitle } from "@/lib/game-catalog";
import Link from "next/link";

type Activity = Awaited<ReturnType<typeof getStudentData>>["activities"][number];
const dateTime = (value: string) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Fortaleza" }).format(new Date(value));

function ActivityCard({ activity }: { activity: Activity }) {
  return <article className="activity-card activity-wide">
    <div className="activity-header"><span className="game-symbol violet"><Icon name="activities" size={25}/></span><span className="status-pill"><span className="status-dot"/>{activity.submissionStatus ?? activity.state}</span></div>
    <h3>{activity.title}</h3><p className="activity-subtitle">{gameTitle(activity.game)}{activity.topic ? ` · ${activity.topic}` : ""}</p>
    {activity.description && <p>{activity.description}</p>}
    <div className="activity-meta"><span><Icon name="profile" size={16}/>{activity.teacher}</span><span><Icon name="clock" size={16}/>{activity.state === "Agendada" ? `Abre em ${dateTime(activity.opensAt)}` : `Fecha em ${dateTime(activity.closesAt)}`}</span><span>{activity.questionCount} questões</span></div>
    {activity.submittedAt && <p className="activity-subtitle">Enviada em {dateTime(activity.submittedAt)}{activity.gameXp !== null ? ` · +${activity.gameXp} XP` : ""}</p>}
    {activity.game === "CONTRA_O_TEMPO" && activity.state === "Aberta" && !activity.submissionStatus && <Link className="button button-primary activity-button" href={`/aluno/jogos/contra-o-tempo/${activity.id}`}>Jogar Contra o Tempo <Icon name="arrow" size={17}/></Link>}
    {activity.game === "TABUADA_FLASH" && activity.state === "Aberta" && !activity.submissionStatus && <Link className="button button-primary activity-button" href={`/aluno/jogos/tabuada-flash/${activity.id}`}>Jogar Tabuada Flash <Icon name="arrow" size={17}/></Link>}
  </article>;
}

export default async function AtividadesPage() {
  const { activities, student } = await getStudentData();
  const open = activities.filter(item => item.state === "Aberta" && !item.submissionStatus);
  const scheduled = activities.filter(item => item.state === "Agendada" && !item.submissionStatus);
  const history = activities.filter(item => item.submissionStatus || item.state === "Fechada");
  return <div className="page-flow"><div className="page-heading"><div><span className="eyebrow">SUAS MISSÕES</span><h1>Atividades</h1><p>{student.className ? `Atividades da turma ${student.className}.` : "Você ainda não está vinculado a uma turma."}</p></div></div>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">DISPONÍVEL AGORA</span><h2>Atividades abertas</h2></div></div>{open.length ? <div className="student-activity-list">{open.map(item => <ActivityCard key={item.id} activity={item}/>)}</div> : <div className="card-surface student-empty">Nenhuma atividade aberta para sua turma no momento.</div>}</section>
    {scheduled.length > 0 && <section className="section-block"><div className="section-heading"><div><span className="eyebrow">EM BREVE</span><h2>Agendadas</h2></div></div><div className="student-activity-list">{scheduled.map(item => <ActivityCard key={item.id} activity={item}/>)}</div></section>}
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">SUA JORNADA</span><h2>Histórico</h2></div></div>{history.length ? <div className="student-activity-list">{history.map(item => <ActivityCard key={item.id} activity={item}/>)}</div> : <div className="card-surface student-empty">Seu histórico aparecerá aqui quando houver atividades concluídas ou encerradas.</div>}</section>
  </div>;
}
