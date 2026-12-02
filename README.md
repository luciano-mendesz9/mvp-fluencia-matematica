# Fluência Matemática

MVP de uma plataforma de atividades matemáticas gamificadas para escolas municipais. Há autenticação com Prisma, PostgreSQL Neon, JWT e refresh token. Contra o Tempo e Tabuada Flash são jogáveis e salvam resultados no banco. O professor acompanha turmas e alunos em um dashboard de diagnóstico com exportação CSV e PDF.

## Executar

```bash
npm install
npm run db:generate
npm run db:migrate
npm run dev
```

Antes, copie `.env.example` para `.env` e configure as conexões Neon e `JWT_SECRET`. Use `npm run create-school` e `npm run create-user -- student|teacher|coordinator|admin` para provisionar contas. Entre em `/login` com email ou código de aluno e senha. Consulte [autenticação e provisionamento](docs/tecnico/autenticacao-e-provisionamento.md).

## Rotas disponíveis

- `/aluno` — início, posição, XP, patente, atividade e histórico.
- `/aluno/vitrine` — jogos disponíveis e bloqueados.
- `/aluno/atividades` — atividade em andamento e histórico.
- `/aluno/ranking` — classificação da turma.
- `/aluno/perfil` — editor de avatar SVG.
- `/coordenacao` — painel demonstrativo da coordenação, restrito ao papel de coordenador.
- `/professor` — dashboard inicial com diagnóstico da turma e do aluno, metas, tendências e relatórios; atividades, banco global de questões, turmas e correção integrados ao banco.
- `/admin` — página de chegada para contas administrativas.
- `/login` — autenticação real; primeiro acesso exige troca de senha.

As decisões de produto estão em [docs/README.md](docs/README.md).
As definições e limites do dashboard, assim como a preparação para Vercel, estão em [docs/tecnico/dashboard-professor.md](docs/tecnico/dashboard-professor.md).
