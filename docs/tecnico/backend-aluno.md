# Backend da área do aluno

## Fontes e isolamento

`src/lib/student-data.ts` parte de `requireRole("STUDENT")`, valida a turma ativa (`User.classId`, escola, status e exclusão lógica) e consulta apenas atividades não rascunho daquela turma. O envio consultado pertence sempre ao aluno autenticado. A classificação consulta somente estudantes ativos da mesma turma/escola; nomes são reduzidos a primeiro nome e inicial. A lista comum não envia gabaritos. A rota específica do Contra o Tempo entrega o gabarito ao aluno autorizado para viabilizar jogo offline com feedback imediato; veja [Contra o Tempo](../produto/contra-o-tempo.md).

O estado de uma atividade considera `status`, `manualOverride`, `opensAt` e `closesAt`. O histórico de respostas vem de `ActivitySubmission`; subjetivas pendentes seguem a função de correção compartilhada com a área do professor. O Contra o Tempo usa `GET` e `POST /api/student/games/contra-o-tempo/[id]` para preparar e confirmar a partida.

## Persistência

- `User.avatar` (`JSONB` opcional) guarda escolhas, não o SVG. `PUT /api/student/avatar` exige sessão válida, papel de aluno, primeiro acesso concluído, origem compatível e valores da lista permitida. Respostas não são cacheadas.
- `XpEvent` guarda `studentId`, `classId`, `activityId` opcional, `sourceKey` único, valor, motivo e data. O ranking soma apenas eventos da turma atual, enquanto a patente usa o total confirmado do aluno. O Contra o Tempo concede XP apenas em sua transação de submissão autenticada.
- As migrações `20261121210000_student_profile_xp` e `20261121211000_student_xp_class_scope` foram aplicadas ao banco Neon configurado no ambiente de desenvolvimento em 21/11/2026.

## Contrato do primeiro jogo

O Contra o Tempo valida turma e atividade, impede segunda tentativa, registra respostas e calcula XP idempotente. A regra completa está em [Contra o Tempo](../produto/contra-o-tempo.md). Os futuros jogos terão regras próprias.

O Tabuada Flash usa `GET` e `POST /api/student/games/tabuada-flash/[id]`. O servidor envia as mesmas questões a todos os alunos da turma em ordem própria e determinística, valida a única submissão, registra o diagnóstico por questão e concede XP. A regra completa está em [Tabuada Flash](../produto/tabuada-flash.md).

## Verificação

Na etapa anterior, `prisma generate`, `prisma validate`, TypeScript, ESLint e `next build --webpack` passaram, e as migrações do avatar e XP foram aplicadas. Nesta entrega, a nova migração do Contra o Tempo foi criada, mas não aplicada ao banco remoto a partir desta sessão. O build, lint, validação de esquema e testes das regras do jogo passaram. Ainda falta validação autenticada de ponta a ponta com uma atividade e conta reais.
