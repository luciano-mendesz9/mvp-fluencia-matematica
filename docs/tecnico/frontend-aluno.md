# Área do aluno

## Estado atual

As rotas `/aluno`, `/aluno/atividades`, `/aluno/vitrine`, `/aluno/ranking` e `/aluno/perfil` leem dados da conta autenticada no servidor. O layout exige papel `STUDENT`; consultas de atividades e ranking usam somente a turma ativa da mesma escola. Alunos sem turma veem estados vazios. O antigo módulo de dados demonstrativos foi removido.

- **Início:** nome, avatar, posição da turma, XP confirmado, patente, próxima atividade aberta e histórico de envios reais.
- **Atividades:** separa abertas, agendadas e histórico. Mostra professor, minigame, quantidade de questões e datas. O estado considera abertura/fechamento manual e janela de datas. Um envio pode aparecer como “Aguardando correção” quando há resposta subjetiva ainda não reconhecida automaticamente nem corrigida pelo professor.
- **Ranking:** lista apenas alunos ativos da própria turma, com primeiro nome e inicial do sobrenome. XP de ranking é filtrado pela turma; empates compartilham posição e são exibidos em ordem alfabética. Sem XP confirmado, o pódio não é exibido.
- **Perfil:** o editor SVG salva as nove opções do avatar na coluna `User.avatar` por `PUT /api/student/avatar`. A mesma escolha aparece no menu, painel, perfil e ranking, inclusive em outro dispositivo após novo carregamento. O servidor só aceita valores previstos no catálogo de opções.
- **Patente:** calculada a partir do XP confirmado total em `src/lib/ranks.ts`. Os 18 limiares continuam provisórios até a definição das regras dos minigames.
- **Vitrine:** usa `showcaseGames` em `src/lib/game-catalog.ts`, um array constante exportado com título, descrição e nome do arquivo do banner de cada jogo. Os PNGs ficam em `src/assets/minigame-banners/`. O banner fica em preto e branco quando não há atividade aberta e pendente de resposta para aquele jogo na turma. Uma atividade do Contra o Tempo ou Tabuada Flash abre o jogo diretamente; com várias atividades, o aluno escolhe uma na lista.

## Imagens

`contra-o-tempo.png` é o banner de **Contra o Tempo**. A arte usa `src/assets/hero-explorer.png` como referência de estilo: personagem 3D, cronômetro roxo e elementos matemáticos. Os recortes 3D do mascote e do troféu ficam em `public/games/contra-o-tempo/`. Também há banners para jogos futuros. Títulos e regras ficam em HTML acessível, fora das imagens.

## Limites

O Contra o Tempo é jogável em tela cheia em `/aluno/jogos/contra-o-tempo/[id]`; o Tabuada Flash usa `/aluno/jogos/tabuada-flash/[id]`. O XP só entra no ranking após a confirmação do servidor. Os limiares atuais de patente são provisórios. O editor de avatar mostra erro se o salvamento falhar; a escolha é otimista na tela e deve ser refeita caso o servidor a rejeite.
