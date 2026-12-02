# Tabuada Flash

O professor cria uma atividade para uma turma com uma ou mais operações, tabuadas de 2 a 12, níveis e 10 a 30 questões. A distribuição é igual entre os níveis escolhidos; o resto vai para o mais difícil. Os exemplos de básico, médio e avançado mudam com as operações e tabuadas selecionadas. O botão **Criar atividade** congela um conjunto para toda a turma. **Gerar outra** copia a configuração para uma nova versão. Questões geradas não são editáveis.

O gerador puro em `src/lib/tabuada-flash.ts` recebe uma seed opcional. Para novas atividades, cada questão tem dois números e uma operação. Os níveis alteram o intervalo do fator variável: básico até 8, médio até 12 e avançado até 20; quando a seleção é muito restrita e exige muitas questões distintas, o intervalo aumenta apenas o necessário. Divisões são exatas e subtrações não têm resultado negativo. A avaliação também continua aceitando expressões antigas com mais termos. A atividade grava uma seed nova, a configuração e as questões geradas em `Activity.flashConfig` e `ActivityQuestion.flashData`.

Cada aluno vê as mesmas questões em uma ordem determinística própria dentro de cada nível, mantendo básico → médio → avançado. Formato e modo ficam fixos por questão. O aluno verifica cada resposta, vê o acerto ou erro imediatamente e avança; há uma resposta por questão e uma única submissão por atividade. Os modos são alternativas, reta numérica com cinco pontos, teclado próprio e blocos. Blocos aceitam qualquer sequência de peças disponíveis que forme uma expressão válida com o resultado pedido. O feedback sonoro pode ser desativado; animações respeitam movimento reduzido. A correção imediata é local, e a pontuação final depende da validação do servidor.

O servidor valida novamente as respostas e grava acerto, tempo por questão, modo, formato e tentativas em `ActivityAnswer`. O XP é 8, 12 ou 18 por acerto conforme o nível, sem bônus de tempo. O detalhe da atividade mostra acertos, erros e tempo médio por operação, tabuada, nível e aluno; o detalhe da submissão mostra os mesmos recortes para o aluno e suas respostas individuais. Cada questão conta em todas as operações que usa e nas tabuadas usadas como base pelo gerador.

Excluir uma atividade sem respostas remove a atividade e suas questões. Havendo respostas, a ação arquiva e fecha a atividade, preservando resultados e XP. A exclusão exige confirmação. Atividades arquivadas permanecem no histórico do professor e, para quem já respondeu, no histórico do aluno.

## Rotas e verificação

- `POST /api/teacher/activities/tabuada-flash`: gera e publica a atividade para uma turma atribuída.
- `DELETE /api/teacher/activities/[id]`: exclui sem respostas ou arquiva com respostas.
- `GET/POST /api/student/games/tabuada-flash/[id]`: prepara e confirma a partida do aluno autenticado.

Executar `node --import tsx src/lib/tabuada-flash.test.ts`, `npx prisma validate`, `npm run lint`, `npx tsc --noEmit` e `npm run build`. Aplicar a migração `20261130120000_tabuada_flash` com conexão direta antes de usar o jogo em um banco de destino. O tempo de resposta é medido no navegador e, portanto, é um dado pedagógico, não uma prova antifraude.
