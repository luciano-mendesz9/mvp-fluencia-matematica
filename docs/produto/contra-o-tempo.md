# Contra o Tempo

## Jornada

O professor cria e publica uma atividade para uma turma atribuída a ele, com 10 a 30 questões objetivas ou de verdadeiro/falso. Questões criadas diretamente na atividade começam com a série da turma. Antes da data de abertura, a atividade aparece como agendada na lista do aluno; quando abre, a vitrine e a lista oferecem a entrada ao jogo. A partida usa uma rota própria, sem a sidebar, e aceita enunciados de até 1.000 caracteres e alternativas de até 500 caracteres. Cada aluno tem uma tentativa confirmada por atividade.

## Relógio e pontuação

- Tempo inicial: soma de 8 segundos por questão fácil, 12 por média ou 17 por difícil, mais 1 segundo por cada 45 caracteres iniciados de enunciado e alternativas. Limites: 90 a 900 segundos. A prévia aparece no formulário do professor.
- Acerto: 8 XP (fácil), 12 XP (média) ou 18 XP (difícil) e +1 segundo, sem ultrapassar o tempo inicial. Erro: 0 XP e −2 segundos. Não há XP negativo.
- Ao responder todas antes de o relógio zerar, o aluno recebe ainda `arredondar(XP dos acertos × 0,2 × tempo restante / tempo inicial)`. O bônus é zero em partidas incompletas ou sem tempo restante.
- O relógio continua correndo quando a aba é fechada. Respostas são definitivas; não há pausa, repetição nem mudança de resposta. O resultado confirmado pelo servidor alimenta o XP e o ranking.
- Os efeitos sonoros são gerados pelo navegador, com controle de mudo. Animações respeitam a preferência de movimento reduzido.

## Offline e sincronização

Ao abrir o jogo online, o servidor entrega todas as questões e um ticket assinado, vinculado ao aluno e à atividade. O pacote e o progresso ficam no IndexedDB. Um service worker prepara a página, os arquivos estáticos e os assets para reabertura offline; a preparação depende de conexão e armazenamento disponível no dispositivo. Quando a partida termina sem internet, o resultado fica pendente e o envio é repetido ao reconectar ou pelo botão manual. O XP exibido como confirmado só vem da resposta do servidor.

**Limite de integridade:** a correção imediata e os sons de acerto/erro sem rede exigem que o gabarito esteja no dispositivo. O servidor recalcula acertos, XP e relógio e rejeita sequências inválidas, mas não consegue provar que o relógio ou o gabarito não foram manipulados em um navegador offline. O bônus de tempo fica limitado a 20% do XP das questões, e toda atividade aceita apenas uma submissão. Para avaliações de alta exigência, será necessário um modo exclusivamente online com cronômetro e correção no servidor.

O ticket pode ser sincronizado até 24 horas após o fechamento programado (ou 24 horas após a preparação, caso o professor tenha reaberto manualmente). Isso permite terminar uma partida preparada antes do fechamento. Uma segunda tentativa em outro aparelho recebe conflito; a primeira submissão confirmada prevalece. Reenvio com o mesmo `clientAttemptId` devolve o resultado existente. Ao sair da conta, o app avisa sobre envio pendente e limpa o armazenamento local do jogo. O cache e o armazenamento do navegador podem ser apagados pelo sistema; um resultado nunca enviado não é recuperável pelo servidor.

## Implementação

- `GET /api/student/games/contra-o-tempo/[id]`: valida sessão, escola, turma, estado aberto e ausência de submissão; entrega pacote e ticket sem cache HTTP.
- `POST` na mesma rota: valida ticket, tentativa e sequência; calcula XP no servidor; grava `ActivitySubmission`, `ActivityAnswer` e `XpEvent` em transação. As restrições únicas impedem duplicação.
- A migração `20261122120000_contra_o_tempo` adiciona `clientAttemptId` único e `gameResult` JSONB à submissão. Aplicar com `npm run db:migrate` no ambiente de destino antes de usar o jogo.
- Assets do jogo: `public/games/contra-o-tempo/`. A tela usa CSS e os dois recortes 3D gerados para esta mecânica.

## Verificação

Executar `node --import tsx src/lib/contra-o-tempo.test.ts`, `npm run lint`, `npx tsc --noEmit` e `npm run build`. A validação autenticada com professor e aluno e a aplicação da migração dependem do banco configurado no ambiente de destino.
