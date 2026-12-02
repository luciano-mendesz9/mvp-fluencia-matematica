# Autenticação e provisionamento

## Estado implementado

- Prisma 7 com adapter Neon e conexão `DATABASE_URL` para aplicação. A CLI de migração usa `DIRECT_URL` sem pooler.
- Escola com UUID, nome, endereço e INEP textual único. Usuário tem um dos papéis `ADMIN`, `COORDINATOR`, `TEACHER`, `STUDENT`.
- Admin tem email e não precisa de escola. Coordenador e professor têm email e escola. Aluno tem escola e código único `ITA<ano>.<quatro dígitos>`; turma é opcional e pode ser atribuída pela coordenação.
- Senhas são hash bcrypt. Contas criadas no terminal exigem troca no primeiro acesso; a troca revoga todas as sessões e exige novo login.
- O login fornece JWT em cookie `HttpOnly`, válido por duas horas, e refresh token aleatório em cookie `HttpOnly`, com hash no banco e validade máxima de sete dias. O refresh gira o token. Logout revoga a sessão e limpa os cookies.
- Cinco falhas de login por identificador em 15 minutos bloqueiam novas tentativas até o fim da janela.
- `src/proxy.ts` verifica assinatura, validade, papel e fluxo de primeiro acesso antes das rotas privadas. Os layouts privados consultam também o banco para confirmar sessão ativa, conta ativa e papel atual. As APIs de autenticação verificam a origem.

## Configuração

1. Copie `.env.example` para `.env` e preencha `DATABASE_URL` (pooler), `DIRECT_URL` (conexão direta ao mesmo banco) e `JWT_SECRET` (pelo menos 32 caracteres aleatórios).
2. Execute `npm install`, `npm run db:generate` e `npm run db:migrate`.
3. Crie uma escola com `npm run create-school`. O comando pergunta nome, endereço e INEP e imprime o UUID.
4. Crie usuários com `npm run create-user -- admin`, `npm run create-user -- coordinator`, `npm run create-user -- teacher` ou `npm run create-user -- student`. Para os três últimos, informe o UUID da escola. Professor e aluno podem existir sem turma.
5. Adultos entram com email e senha. Alunos entram com código e senha. Coordenador, professor e aluno recebem senha inicial `12345678`; a senha inicial de admin é informada ao criar a conta. Todos trocam a senha no primeiro acesso.

## Limites atuais

- O painel do aluno usa dados reais de turma, atividades e XP. Relatórios pedagógicos amplos ainda não existem. O professor tem atividades, banco global de questões e gestão de alunos das turmas atribuídas; admin ainda tem apenas uma página de chegada. O Contra o Tempo usa atividades reais e grava respostas após aplicar a migração correspondente.
- A migração está versionada em `prisma/migrations/`. Ela deve ser aplicada em um banco Neon configurado; o repositório não contém credenciais.
- As APIs do professor validam escola, vínculo de turma e autoria perto da fonte de dados. O proxy não substitui essa checagem.
