# Modelo de dados

O `prisma/schema.prisma` e as migrações implementam autenticação, coordenação, a área do professor e a leitura/persistência da área do aluno. O restante do domínio abaixo é proposta para as próximas etapas.

## Implementado

| Entidade | Campos e relações principais |
| --- | --- |
| `School` | UUID, nome, endereço, INEP textual único; possui usuários, turmas, questões globais e atividades. |
| `User` | UUID, escola opcional para admin, turma opcional para aluno, papel, email ou código de acesso, hash bcrypt, situação, primeiro acesso e opções de avatar em JSON. |
| `AuthSession`, `LoginAttempt` | Sessões revogáveis com hash do refresh token e controle de falhas de login. |
| `SchoolClass`, `ClassTeacher` | Turma da escola, série 1–5, ano, turno e vínculos de professores. Aluno usa `User.classId`. |
| `AuditEvent` | Escola, autor, alvo, ação e instante. |
| `GlobalQuestion` | Autor e escola, rascunho/publicada, tipo, enunciado, assunto, série, dificuldade, alternativas JSON, gabarito e exclusão lógica. Questões publicadas são visíveis a professores de todas as escolas. |
| `Activity` | Professor, escola, turma, título, descrição, tema, minigame, abertura/fechamento, situação e abertura/fechamento manual. Uma atividade pertence a uma turma. O Tabuada Flash adiciona configuração JSON e arquivamento. |
| `ActivityQuestion` | Cópia independente da questão na atividade, com posição, conteúdo e gabarito congelados; `sourceGlobalId` é só referência de origem. O Tabuada Flash adiciona os dados da expressão e do modo em JSON. |
| `ActivitySubmission` | Um envio por aluno e atividade, com data; a unicidade é garantida por `(activityId, studentId)`. O Contra o Tempo também grava `clientAttemptId` único e `gameResult` JSONB. |
| `XpEvent` | Lançamento de XP por aluno e turma, origem única para idempotência, atividade opcional, motivo e data. O Contra o Tempo concede XP em transação com a submissão. |
| `ActivityAnswer` | Resposta por questão/envio, nota manual opcional, comentário, revisor e horário; chave composta `(submissionId, questionId)`. O Tabuada Flash registra também acerto, tempo, tentativas, formato e modo. |

As APIs verificam escola, papel, autoria e vínculo da turma antes de consultar ou alterar registros. As chaves estrangeiras sozinhas não substituem essas verificações. A correção automática da subjetiva é calculada a partir do gabarito da cópia da atividade, com prioridade para a decisão manual.

## Ainda proposto

| Entidade | Finalidade |
| --- | --- |
| `Enrollment` | Histórico de remanejamento entre turmas. Hoje `User.classId` guarda apenas a turma atual. |
| `Attempt` | Tentativa com início, interrupção, envio, ID local estável e sincronização offline. |
| `PerformanceEvent` | Eventos de diagnóstico por minigame. |

A estrutura dos jogos futuros e parte do diagnóstico ainda dependem de especificação. O Contra o Tempo tem regras próprias em [Contra o Tempo](../produto/contra-o-tempo.md). Para a migração do professor, veja [Backend do professor](backend-professor.md).
