"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { StatusBadge } from "@/components/coordination-ui";
import { refreshCoordinationData, useCoordinationData } from "@/lib/coordination-demo";

export default function CoordinationDashboard() {
  const data = useCoordinationData();
  if (!data.loaded) return <div className="coord-page" role="status"><h1>{data.error ? "Não foi possível carregar o painel" : "Carregando painel..."}</h1>{data.error && <><p>{data.error}</p><button type="button" className="coord-button secondary" onClick={() => void refreshCoordinationData()}>Tentar novamente</button></>}</div>;

  const currentYear = new Date().getFullYear();
  const activeYears = data.classes.filter(item => item.status === "ativo").map(item => item.academicYear);
  const academicYear = activeYears.includes(currentYear) ? currentYear : activeYears.length ? Math.max(...activeYears) : currentYear;
  const teachers = data.users.filter((user) => user.role === "TEACHER" && user.status === "ativo");
  const students = data.users.filter((user) => user.role === "STUDENT" && user.status === "ativo");
  const classes = data.classes.filter((item) => item.status === "ativo" && item.academicYear === academicYear);
  const activeTeacherIds = new Set(teachers.map(teacher => teacher.id));
  const activeClassIds = new Set(classes.map(item => item.id));
  const uncovered = classes.filter((item) => !item.teacherIds.some(id => activeTeacherIds.has(id)));
  const unassigned = students.filter((student) => !student.classId || !activeClassIds.has(student.classId));
  const activeCoordinators = data.users.filter((user) => user.role === "COORDINATOR" && user.status === "ativo").length;
  const distribution = [1, 2, 3, 4, 5].map((grade) => ({ grade, count: students.filter((student) => classes.some(item => item.id === student.classId && item.gradeYear === grade)).length }));
  const maxGrade = Math.max(...distribution.map((item) => item.count), 1);

  return <div className="coord-page">
    <div className="coord-page-intro"><div><span className="coord-eyebrow">PAINEL DE GESTÃO • ANO LETIVO {academicYear}</span><h1>Visão geral da escola</h1><p>Acompanhe os cadastros e a organização das turmas em um só lugar.</p></div><div className="coord-intro-actions"><Link className="coord-button primary" href="/coordenacao/usuarios"><Icon name="users" size={17}/> Gerenciar usuários</Link></div></div>
    <section className="coord-welcome"><div><span>✦  FLUÊNCIA MATEMÁTICA</span><h2>Olá, {data.viewer?.firstName}.</h2><p>Um panorama simples da sua escola para você planejar os próximos passos com clareza.</p></div><div className="coord-welcome-school"><Icon name="school" size={24}/><small>UNIDADE EM FOCO</small><strong>{data.school?.name}</strong><span>INEP {data.school?.inepCode}</span></div></section>
    <section className="coord-kpi-grid" aria-label="Indicadores da escola">
      <Kpi icon="users" label="Alunos ativos" value={students.length} note="Na escola" tone="blue" href="/coordenacao/usuarios" />
      <Kpi icon="profile" label="Professores ativos" value={teachers.length} note="Equipe docente" tone="violet" href="/coordenacao/usuarios" />
      <Kpi icon="classes" label="Turmas ativas" value={classes.length} note={`Ano letivo ${academicYear}`} tone="teal" href="/coordenacao/turmas" />
      <Kpi icon="school" label="Coordenadores" value={activeCoordinators} note="Equipe de gestão" tone="amber" href="/coordenacao/usuarios" />
    </section>
    <div className="coord-dashboard-grid">
      <section className="coord-panel"><div className="coord-panel-heading"><div><span className="coord-eyebrow">DISTRIBUIÇÃO DE ALUNOS</span><h2>Alunos por ano escolar</h2><p>Contagem de alunos ativos em turmas ativas de {academicYear}.</p></div><span className="coord-panel-icon"><Icon name="chart" size={19}/></span></div><div className="coord-grade-chart">{distribution.map((item) => <div className="coord-grade-row" key={item.grade}><strong>{item.grade}º ano</strong><div className="coord-grade-track"><span style={{ width: `${item.count / maxGrade * 100}%` }}/></div><b>{item.count}</b></div>)}</div><p className="coord-panel-footnote">{unassigned.length} aluno{unassigned.length === 1 ? " ativo" : "s ativos"} sem turma ativa em {academicYear}.</p></section>
      <section className="coord-panel"><div className="coord-panel-heading"><div><span className="coord-eyebrow">PONTOS DE ATENÇÃO</span><h2>Organização escolar</h2><p>Itens que merecem acompanhamento.</p></div></div><div className="coord-attention-list"><Link href="/coordenacao/usuarios" className="coord-attention-item"><span className="coord-attention-icon amber"><Icon name="users" size={20}/></span><span><strong>{unassigned.length} alunos sem turma ativa</strong><small>Revise as matrículas para incluí-los.</small></span><Icon name="chevron" size={16}/></Link><Link href="/coordenacao/turmas" className="coord-attention-item"><span className="coord-attention-icon violet"><Icon name="profile" size={20}/></span><span><strong>{uncovered.length} turmas sem professor ativo</strong><small>Associe docentes às turmas.</small></span><Icon name="chevron" size={16}/></Link><div className="coord-attention-item"><span className="coord-attention-icon teal"><Icon name="check" size={20}/></span><span><strong>{classes.length - uncovered.length} turmas com professor ativo</strong><small>Vínculos da equipe docente ativos.</small></span></div></div></section>
    </div>
    <section className="coord-panel coord-classes-preview"><div className="coord-panel-heading"><div><span className="coord-eyebrow">ESTRUTURA DA ESCOLA</span><h2>Turmas em destaque</h2><p>Acesse uma turma para consultar e gerenciar seus alunos.</p></div><Link href="/coordenacao/turmas" className="coord-text-link">Ver todas <Icon name="arrow" size={16}/></Link></div><div className="coord-preview-classes">{classes.slice(0, 4).map((item) => <Link key={item.id} href={`/coordenacao/turmas/${item.id}`} className="coord-preview-class"><span className="coord-class-icon"><Icon name="classes" size={21}/></span><span><strong>{item.name}</strong><small>{students.filter((user) => user.classId === item.id).length} alunos ativos · {item.shift}</small></span><StatusBadge status={item.status}/><Icon name="chevron" size={17}/></Link>)}</div></section>
  </div>;
}

function Kpi({ icon, label, value, note, tone, href }: { icon: "users" | "profile" | "classes" | "school"; label: string; value: number; note: string; tone: string; href: string }) {
  return <Link href={href} className="coord-kpi"><span className={`coord-kpi-icon ${tone}`}><Icon name={icon} size={21}/></span><span className="coord-kpi-label">{label}</span><strong>{value.toLocaleString("pt-BR")}</strong><span className="coord-kpi-footer"><small>{note}</small><Icon name="arrow" size={16}/></span></Link>;
}
