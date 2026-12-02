# Frontend do professor

A área `/professor` usa o login JWT existente, exige o papel `TEACHER` e usa o endpoint de logout compartilhado. As páginas abaixo consultam e alteram dados no Postgres por `/api/teacher/*`. O provedor de dados recarrega a visão do servidor depois de cada mutação; não usa `localStorage`. As APIs, validações e migração estão em [Backend do professor](backend-professor.md).

| Rota | Comportamento |
| --- | --- |
| `/professor` | Redireciona para atividades; não há dashboard. |
| `/professor/atividades` | Lista atividades do professor, de todas as turmas, da mais recente à mais antiga, com busca, filtros e paginação de 8. |
| `/professor/atividades/novo-quizz` | Salva e publica uma atividade Contra o Tempo para uma turma atribuída, com título, descrição, datas e tema opcional. Exige 10 a 30 questões objetivas ou verdadeiro/falso e mostra tempo estimado. Questões criadas na atividade começam com a série da turma selecionada. |
| `/professor/atividades/novo-tabuada-flash` | Configura operações, tabuadas e níveis; mostra exemplos e distribuição; gera uma atividade Tabuada Flash com 10 a 30 questões fixas. Uma nova versão copia a configuração, sem editar as questões anteriores. |
| `/professor/atividades/[id]` | Mostra metadados, alunos, envios, situação, botão de abertura/fechamento e gaveta com o gabarito. |
| `/professor/atividades/[id]/[submissionId]` | Mostra respostas do aluno e permite corrigir subjetivas com observação. |
| `/professor/banco-de-questoes` | Mostra questões publicadas de qualquer escola, com autor, escola, filtros, paginação e modal de detalhes. Em “Minhas questões”, o professor cria, edita, publica, retira da publicação e exclui as próprias questões. |
| `/professor/turmas` | Mostra as turmas atribuídas em cartões clicáveis. |
| `/professor/turmas/[id]` | Lista alunos reais da turma com busca, filtro, paginação, criação, edição, inativação, exclusão lógica e redefinição de senha. |

Na criação da atividade, o banco global abre em gaveta à direita, com busca por assunto/enunciado, filtro de série e “Ver mais” a cada 30 itens. Ao adicionar uma questão, o editor cria uma cópia independente, que pode ser alterada sem mudar o banco global. A gaveta de questões da atividade também abre pela direita. As duas entram com animação deslizante, desativada para quem prefere movimento reduzido. O rádio de gabarito objetivo tem nome acessível sem sobrepor a letra da alternativa.

A resposta subjetiva pode ter texto esperado opcional em atividades legadas. O servidor normaliza acentos, maiúsculas, pontuação e espaços; correspondência exata é correta automaticamente. As demais respostas preenchidas aguardam correção manual, que tem prioridade. A comparação não entende sinônimos, unidades ou expressões equivalentes. O banco geral só envia gabaritos aos professores; o pacote de partida do Contra o Tempo envia o gabarito ao aluno autorizado para correção offline imediata, conforme o [contrato do jogo](../produto/contra-o-tempo.md).

Turmas, alunos, questões globais e atividades agora são registros do banco. O código criado para um novo aluno permite login com senha inicial `12345678` e exige troca no primeiro acesso. A exclusão lógica só é permitida sem respostas; com histórico, o aluno pode ser inativado. O professor vê apenas suas turmas e atividades. O banco global mostra publicadas de todas as escolas e rascunhos próprios.

O Contra o Tempo e o Tabuada Flash enviam submissões, respostas e XP às tabelas existentes, após aplicar suas migrações. O detalhe do Tabuada Flash resume acertos e tempo por operação, tabuada, nível e aluno. Os registros fictícios que a prévia anterior guardou no navegador não são importados. A paginação e os filtros atuais são feitos no navegador após a carga autorizada; para escala maior, devem passar às consultas do servidor.
