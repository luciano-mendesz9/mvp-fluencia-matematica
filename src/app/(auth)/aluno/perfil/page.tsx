import Image from "next/image";
import { AvatarEditor } from "@/components/avatar-editor";
import { Icon } from "@/components/icons";
import { getStudentData } from "@/lib/student-data";
import { getRank, rankCatalog } from "@/lib/ranks";

export default async function PerfilPage() {
  const { student } = await getStudentData();
  const rank = getRank(student.xp);
  return <div className="page-flow"><div className="page-heading"><div><span className="eyebrow">UM JEITO SÓ SEU DE BRILHAR</span><h1>Meu perfil</h1><p>Monte seu avatar e acompanhe sua jornada matemática.</p></div></div><div className="profile-grid"><AvatarEditor/><div className="profile-side"><section className="card-surface identity-card"><span className="eyebrow">SEUS DADOS</span><h2>{student.fullName}</h2><p><Icon name="school" size={18}/>{student.school}</p><p><Icon name="activities" size={18}/>{student.className ?? "Sem turma atribuída"}</p><div className="identity-rank"><Image src={rank.icon} alt="" width={60} height={60}/><div><small>Sua patente · {student.xp.toLocaleString("pt-BR")} XP</small><strong>{rank.title}</strong></div></div></section><section className="card-surface patents-card"><span className="eyebrow">CONTINUE EVOLUINDO</span><h2>Patentes</h2><p>Seis patentes, cada uma com três divisões. Limiares provisórios.</p><div className="patents-list">{rankCatalog.map(tier => <div className="patent-row" key={tier.name}><Image src={tier.icon} alt="" width={43} height={43}/><div><strong>{tier.name}</strong><span>{tier.divisions.map(division => division.title.split(" ").at(-1)).join(" · ")}</span></div><small>{tier.divisions[0].threshold.toLocaleString("pt-BR")} XP</small></div>)}</div></section></div></div></div>;
}
