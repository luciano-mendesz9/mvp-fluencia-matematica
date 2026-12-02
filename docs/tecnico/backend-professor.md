# Backend da área do professor

## Escopo e modelo

Esta entrega substitui o armazenamento local de `/professor/atividades/*`, `/professor/banco-de-questoes` e `/professor/turmas` por Prisma/Postgres. O login JWT e o logout existentes continuam protegendo a área. As rotas de API verificam novamente a sessão, o papel `TEACHER`, a escola e o vínculo do professor com a turma; o `proxy.ts` sozinho não é usado como autorização de dados.

A migração adiciona questões globais, atividades, cópias das questões da atividade, envios de alunos e respostas. A questão usada numa atividade é uma cópia independente do banco global. O banco retorna questões publicadas de qualquer escola e os rascunhos do autor; apenas o autor pode editar, publicar, voltar a rascunho ou excluir sua questão. A autoria e a escola são gravadas no servidor, nunca aceitas do navegador.

Turmas e alunos vêm das tabelas reais `SchoolClass`, `ClassTeacher` e `User`. O professor só vê e gerencia alunos de turmas às quais está vinculado. Ao criar um aluno, o servidor gera código `ITA<ano>.<quatro dígitos>`, senha inicial `12345678` com bcrypt e exige troca no primeiro acesso. A exclusão é lógica; se houver respostas, o aluno só pode ser inativado para preservar o histórico.

## APIs

| Método e rota | Uso |
| --- | --- |
| `GET /api/teacher` | Carrega turmas atribuídas, alunos, atividades e envios do professor, questões globais publicadas e rascunhos próprios. |
| `POST /api/teacher/activities` | Cria e publica atividade com questões copiadas. Se a abertura for futura, o estado calculado será agendado e a atividade já aparecerá para os alunos da turma. |
| `POST /api/teacher/activities/tabuada-flash` | Gera e publica questões fixas do Tabuada Flash, validando configuração e turma atribuída. |
| `PATCH /api/teacher/activities/[id]` | Abre ou fecha atividade própria. |
| `DELETE /api/teacher/activities/[id]` | Exclui atividade sem respostas ou arquiva e fecha quando há respostas. |
| `PATCH /api/teacher/activities/[id]/submissions/[submissionId]` | Corrige resposta subjetiva de uma atividade própria. |
| `POST /api/teacher/questions` | Cria questão global própria em rascunho ou publicada. |
| `PUT /api/teacher/questions/[id]` | Edita questão própria ou muda publicação. |
| `DELETE /api/teacher/questions/[id]` | Exclui logicamente questão própria. |
| `POST /api/teacher/classes/[id]/students` | Cadastra aluno na turma atribuída. |
| `PUT /api/teacher/classes/[id]/students/[studentId]` | Edita nome e situação do aluno. |
| `DELETE /api/teacher/classes/[id]/students/[studentId]` | Exclui logicamente aluno sem respostas. |
| `POST /api/teacher/classes/[id]/students/[studentId]/reset-password` | Redefine a senha de aluno ativo da turma para `12345678`, exige troca no próximo acesso e revoga sessões. |

As APIs usam `Cache-Control: no-store`, rejeitam mutações de outra origem, validam UUIDs e campos e retornam erros JSON sem dados sensíveis. A validação de origem compara `Origin` com o cabeçalho `Host` recebido, pois o Next pode normalizar o host de `Request.url` em localhost. Filtros e paginação continuam no navegador nesta versão, após a carga autorizada; a paginação no banco será necessária antes de um catálogo de grande volume.

## Correção e limites

A comparação automática de subjetivas normaliza acentos, caixa, pontuação e espaços. Correspondência exata com a resposta esperada é correta; outra resposta preenchida aguarda correção manual. A decisão manual tem prioridade. O endpoint de correção grava a decisão, observação, professor revisor e horário. Objetivas e verdadeiro/falso usam o gabarito congelado na atividade.

O fluxo do aluno ainda não envia respostas para essas tabelas. Portanto, atividades e turmas passam a refletir registros reais, mas as contagens de resposta começarão vazias até a integração da participação do aluno. Dados fictícios antigos do `localStorage` não são importados para o banco. Se o professor deixar de estar vinculado a uma turma, suas atividades continuam no histórico; a tela mostra a turma e os alunos que enviaram respostas, sem conceder acesso à gestão da turma. Não há publicação ou deploy automático da aplicação nesta entrega.

## Migração e verificação

A migração SQL `20261121200000_teacher_backend` fica versionada em `prisma/migrations/`. Use `DIRECT_URL` não agrupada para `npm run db:migrate` e `DATABASE_URL` agrupada para a aplicação.

Em 21/11/2026, o diff entre o schema anterior do banco configurado em `.env` e o novo schema coincidiu exatamente com o arquivo de migração. `npm run db:migrate` aplicou a migração nesse banco Neon e `npx prisma migrate status` confirmou todas as migrações aplicadas. A consulta após a migração encontrou uma turma, um professor, um vínculo professor-turma e um aluno; ainda não havia questões ou atividades reais. O script `npm run verify:teacher-db` criou escola, usuários, turma, questão, atividade, envio e resposta dentro de uma transação revertida. Relações, correção automática, prioridade da correção manual e rollback passaram. `npm run lint`, `npx tsc --noEmit` e `npm run build` também passaram.

O projeto correspondente ao `DIRECT_URL` não estava acessível na integração Neon disponível nesta sessão; por isso não houve teste numa branch isolada. A migração é aditiva, foi comparada com o schema real antes da aplicação e testada com rollback após a aplicação. As APIs responderam `401` sem sessão para leitura e mutações; não houve validação completa com uma sessão autenticada de professor ou envio real de aluno.
