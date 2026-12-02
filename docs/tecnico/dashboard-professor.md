# Dashboard de diagnóstico do professor

## Escopo entregue

`/professor/dashboard` é a entrada inicial do professor. O painel usa as turmas atribuídas ao professor, salva a última turma escolhida e mantém duas metas por turma: taxa de acerto e participação. O período pode ser 30, 90, 365 dias ou todo o histórico. O recorte considera atividades já abertas dentro do período, inclusive arquivadas, e somente envios aceitos pelo servidor. Atividades futuras e rascunhos não entram.

Há três áreas: visão da turma, lista e ficha dos alunos, e Tabuada Flash. Todas as leituras e exportações passam pela autorização do papel `TEACHER`, escola e vínculo com a turma. A ficha individual inclui assuntos, níveis das questões, participação, evolução, alertas, tabuadas e histórico. A lista mostra selos, status e sinais de queda ou evolução. O PDF permite definir título, abrangência e seções; as planilhas CSV trazem alunos, habilidades, níveis, tabuadas, atividades e histórico do aluno. Os CSVs usam UTF-8 com BOM, `;` como separador e proteção contra fórmulas em campos de texto.

## Definições das métricas

| Indicador | Cálculo |
| --- | --- |
| Taxa de acerto | Respostas corretas / respostas já corrigidas. Respostas pendentes e não enviadas ficam fora do denominador. |
| Participação | Envios de alunos ativos / (alunos ativos atuais × atividades abertas no período). É um indicador aproximado, pois a base atual não registra a data de entrada do aluno na turma. |
| Média por aluno | Média simples da taxa de acerto de alunos ativos que têm ao menos uma resposta corrigida. |
| Mediana e desvio padrão | Calculados sobre essas mesmas taxas individuais; o desvio é populacional, em pontos percentuais. |
| Alunos na meta | Alunos ativos com ao menos 5 respostas corrigidas em 2 atividades e taxa de acerto igual ou acima da meta. |
| Status de habilidade | “Consolidando” a partir de 80%, “Em desenvolvimento” entre 60% e 79,9%, “Atenção” abaixo de 60%, sempre com ao menos 5 respostas corrigidas em 2 atividades. Abaixo disso, “Amostra pequena” ou “Sem dados”. |
| Tendência e projeção | Comparam as duas primeiras e as duas últimas de 4 atividades do mesmo jogo, cada uma com ao menos 5 respostas corrigidas. Variação de 10 pontos ou mais sinaliza avanço ou queda. A projeção linear extrapola metade dessa diferença sobre a média das duas últimas, limitada a 0–100%. É exploratória, sem ajuste por assunto, dificuldade ou composição da turma. |
| Tempo médio | Apenas respostas com tempo individual salvo. O Contra o Tempo atualmente não grava duração por questão; seu tempo aparece como indisponível. |

As métricas de turma usam alunos **ativos**. A ficha de um aluno inativo conserva seu histórico, mas ele não influencia os agregados da turma. XP e selos indicam participação e não compõem a taxa de acerto. Nenhum status é diagnóstico clínico ou prova definitiva de domínio. O professor deve analisar as questões e o contexto de aplicação.

## Jogos atuais e extensão

- **Contra o Tempo:** usa assunto e dificuldade da cópia da questão, resposta corrigida pelo servidor, envio e XP. Respostas não alcançadas pelo tempo não contam como erro na taxa de acerto.
- **Tabuada Flash:** acrescenta operação, tabuada, nível e duração por questão. Uma questão pode contribuir para mais de uma dimensão específica, mas conta uma vez no total geral.
- **Próximos jogos:** devem gravar `Activity.game`, questões com `topic` e `gradeYear`, `ActivitySubmission` e `ActivityAnswer` com `isCorrect` quando a correção é automática, `manualGrade` para subjetivas e `elapsedMs` apenas quando medido por questão. Dados próprios de jogo podem ficar em `flashData` ou em um novo campo versionado. Se um jogo não usar `ActivityQuestion`, deve fornecer um adaptador para o contrato de registros do painel. As regras de meta e status não devem mudar automaticamente quando novos jogos forem adicionados.

## API e persistência

- `GET /api/teacher/dashboard?classId=&period=` retorna turmas autorizadas e o relatório. Sem `classId`, usa a última turma escolhida, ou a primeira disponível.
- `PATCH /api/teacher/dashboard` salva a turma escolhida e, opcionalmente, as duas metas da turma (0–100%).
- `GET /api/teacher/dashboard/export?classId=&period=&format=csv|pdf` aplica a mesma autorização e usa o mesmo agregador da tela. CSV aceita `kind=students|skills|flash|activities|student`; PDF aceita `title`, `sections` e `studentId`.
- Migração `20261130150000_teacher_dashboard` adiciona `TeacherDashboardPreference` e `TeacherDashboardGoal`. Não altera resultados de jogos existentes.

O agregador está em `src/lib/dashboard-analytics.ts`, separado das consultas para permitir testes e inclusão de novos jogos. A consulta filtra atividades pelo período antes de carregar respostas. Em turmas com muitos anos de histórico e uso do filtro “Todo o histórico”, deverão ser consideradas paginação ou pré-agregação.

## Preparação para Vercel

O app permanece em **Next.js Route Handlers**; os cálculos usam as tabelas Prisma já existentes e não exigem um processo Python separado. Isso mantém uma única autenticação, uma única conexão com Neon e um único deploy. O projeto fixa Node 22, identifica `nextjs` em `vercel.json` e executa `prisma generate` antes do build para evitar cliente Prisma desatualizado por cache. O deploy não executa migrações automaticamente.

Configure `DATABASE_URL` (Neon com pooler), `DIRECT_URL` (conexão direta para migrações) e `JWT_SECRET` (ao menos 32 caracteres aleatórios) nos ambientes da Vercel. Use uma branch Neon por ambiente. Antes de publicar a versão que inclui o dashboard, execute `npm run db:migrate` na branch correspondente e confira `npx prisma migrate status`. Depois, faça o deploy da aplicação. Nenhum segredo vai para `NEXT_PUBLIC_*`.
