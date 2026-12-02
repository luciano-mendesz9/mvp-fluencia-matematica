"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { useTeacher } from "@/lib/teacher-demo";

export default function TeacherClassesPage() {
  const { data, ready } = useTeacher();
  return (
    <div className="teacher-page">
      <div className="teacher-page-head">
        <div>
          <span className="teacher-eyebrow">SUAS TURMAS</span>
          <h1>Minhas turmas</h1>
          <p>Uma visão rápida das turmas atribuídas a você.</p>
        </div>
        <Link
          href="/professor/atividades/novo-quizz"
          className="teacher-button teacher-button-primary"
        >
          <Icon name="plus" size={17} /> Nova atividade
        </Link>
      </div>
      <div className="teacher-class-grid">
        {data.classes.map((item) => {
          const activities = data.activities.filter(
            (activity) => activity.classId === item.id,
          );
          return (
            <Link
              key={item.id}
              href={`/professor/turmas/${item.id}`}
              className="teacher-class-card"
            >
              <div className="teacher-class-card-art">
                {/* <span>{item.gradeYear}º</span> */}
                <Icon name="classes" size={33} />
              </div>
              <div className="teacher-class-card-content">
                <span className="teacher-eyebrow">
                  {item.academicYear} · {item.shift.toUpperCase()}
                </span>
                <h2>{item.name}</h2>
                <div className="teacher-class-meta">
                  <span>
                    <Icon name="users" size={17} />
                    {item.students.length} alunos
                  </span>
                  <span>
                    <Icon name="activities" size={17} />
                    {activities.length} atividades
                  </span>
                </div>
                <p>
                  {activities.length
                    ? `Última atividade: ${activities.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0].title}`
                    : "Nenhuma atividade criada para esta turma."}
                </p>
                <span className="teacher-text-button">
                  Abrir turma <Icon name="arrow" size={16} />
                </span>
              </div>
            </Link>
          );
        })}
        {ready && data.classes.length === 0 && (
          <div className="teacher-empty">Nenhuma turma disponível.</div>
        )}
      </div>
    </div>
  );
}
