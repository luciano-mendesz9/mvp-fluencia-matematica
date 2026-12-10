# Vida Matemática — padrão da aventura

## Estado da primeira entrega

Vida Matemática é um jogo permanente para alunos do 5º ano. A vitrine mostra o jogo em primeiro lugar, e a página inicial do aluno tem um banner especial. A rota do jogo é `/aluno/jogos/vida-matematica`. As fases implementadas são **A lista da feira**, [**A encomenda da padaria**](aventura-cotidiano/fase-02-encomenda-padaria.md), [**A horta da praça**](aventura-cotidiano/fase-03-horta-da-praca.md) e [**O carrinho sem saldo**](aventura-cotidiano/fase-04-carrinho-sem-saldo.md) e [**Pizza para três**](aventura-cotidiano/fase-05-pizza-para-tres.md). Para a apresentação, as cinco aparecem abertas no mapa, inclusive para quem ainda não concluiu as anteriores. Não há interface de publicação de novas fases nesta entrega: novas fases são acrescentadas ao catálogo em `src/lib/vida-matematica.ts` e exigem novos recursos visuais.

A fase 3 traz cinco cenários, seis problemas de geometria e cálculo, duas personagens secundárias novas e representações visuais de contorno, área, compra de corda, bandeirinhas e fileiras de mudas. A fase 4 traz cinco cenários, seis problemas de multiplicação, subtração, número negativo e divisão, além da interface visual de loja simulada. O pagamento só ocorre após autorização da Professora Joana. A fase 5 acompanha três amigos na pizzaria: seis problemas de fração e divisão, quatro cenários, sprites novos de Lia e Ravi e divisão visual de fatias e valores.

## Mapa de fases

O mapa segue a referência visual enviada pelo idealizador em 08/12/2026: cabeçalho central, painel “Sua jornada” com total de fases concluídas, título “Fases da Aventura” e cartões horizontais compactos. Cada cartão reúne cenário, número e local da fase, título, descrição, duração aproximada, conquista, estado e ação **Jogar**, **Continuar** ou **Rever**. O controle de lista/grade altera a disposição dos cartões sem alterar o progresso. Em tablet, o painel de jornada passa para cima da lista; em celular, os cartões reorganizam imagem, texto e botão em uma ou duas colunas conforme a largura. O mapa mantém as cinco fases abertas durante a apresentação. As capas das fases ainda não concluídas aparecem em preto e branco; ao concluir uma fase, sua capa volta a ter as cores originais.

No desenvolvimento, o cache do PWA pode manter arquivos do Next.js com o mesmo endereço após uma edição. O service worker `vida-shell-v3` consulta a rede primeiro para `/_next/static/` e só usa o cache quando está offline; ao ativar, remove os caches antigos `vida-shell-v1` e `vida-shell-v2`. Após atualizar o worker, uma nova recarga da aba traz o mapa atualizado. O registro de conclusão e as partidas locais ficam no armazenamento separado e não são apagados por essa troca de cache.

A abertura mostra o mapa, a seleção entre **Souzinha** e **Fernanda**, o título e a descrição do “desafio de hoje”. A história alterna diálogos e cinco desafios de interpretação: custo das maçãs, itens restantes na lista, total, troco e conferência da missão. Respostas erradas dão pista e permitem nova tentativa. O ritmo foi planejado para **cerca de 3 a 5 minutos** de leitura e interação; não há cronômetro que force espera. A conquista é **Explorador da Feira** e a primeira conclusão confirmada concede 60 XP. Repetições não somam XP.

A música de fundo das cinco fases é o instrumental fornecido pelo idealizador, convertido de WebM/Opus para MP3 (`public/games/vida-matematica/trilha-instrumental.mp3`, aproximadamente 5min18s, 96 kb/s). O som vem ativado por padrão e a trilha começa no primeiro toque do aluno para abrir a missão, como exigem os navegadores. Ela toca em loop com volume de 38%, e o botão permite pausar ou retomar; se a reprodução falhar, o botão mostra “Tocar música” e uma mensagem orienta a nova tentativa. Ao concluir uma missão, a trilha para e volta ao início, toca uma única vez `public/games/vida-matematica/efeito-vitoria.mp3` (7,4 segundos, convertido do WebM/Opus fornecido) e o efeito é pausado e reiniciado após terminar. O mapa permanece em silêncio até o aluno abrir outra missão ou jogar novamente. Se o som estiver desligado, o efeito de conclusão não toca. Os efeitos de acerto, erro e avanço usam Web Audio. No acerto, o personagem comemora com confete e três notas ascendentes; no erro, reage com dúvida, a cena sacode e soam duas notas descendentes. Animações de entrada, movimento suave dos personagens, progresso e conclusão respeitam `prefers-reduced-motion`.

## Arte e arquivos

Os [storysheets originais](aventura-cotidiano/personagens.md) são a referência obrigatória. A [biblioteca de 24 sprites](aventura-cotidiano/sprites.md) documenta doze poses reutilizáveis de cada protagonista e suas regras de uso. As peças geradas nesta entrega estão em `public/games/vida-matematica/`:

| Arquivo | Uso |
| --- | --- |
| `feira-cenario.webp` | Cena principal e banners |
| `keven-lista.webp`, `fernanda-lista.webp` | Protagonistas, com mochila e lista |
| `feirante.webp` | Dona Rosa, personagem secundária |
| `macas.webp`, `bananas.webp`, `pao.webp` | Objetos dos desafios |
| `sprites/keven-*.webp`, `sprites/fernanda-*.webp` | Onze expressões e ações por protagonista, selecionadas durante o diálogo |

Foram geradas com a ferramenta interna de imagem, usando os storysheets como referência de estilo e de identidade dos protagonistas. Os PNGs gerados foram convertidos para WebP no repositório; personagens e objetos mantêm transparência. A fase 2 acrescenta quatro cenários (`padaria-fachada`, `padaria-forno`, `padaria-caixa`, `clube-leitura`), duas poses de Dona Bia, duas da Professora Joana, um pão de queijo e uma caixa de entrega. A fase 3 acrescenta cinco cenários, três poses de Seu Mauro, duas de Dona Lina e três objetos. A fase 4 acrescenta cinco cenários, uma pose com celular para cada protagonista, um pacote com quatro lápis e uma caixa escolar; reutiliza a Professora Joana. A fase 5 acrescenta quatro cenários, uma pose com pizza para cada protagonista, duas expressões de Lia e Ravi e uma pizza ilustrada. Os números da encomenda, formas, recibo, mesas e horta são texto da interface para garantir legibilidade e exatidão. A troca de cenário usa uma vinheta em tela cheia com título e subtítulo do destino; com movimento reduzido, a transição é breve e sem animação. A ilustração de dinheiro da prancha gerada foi descartada porque não representava corretamente o real brasileiro.

### Prompts base usados

- **Cenário:** “Feira brasileira de bairro, barracas de frutas, legumes e pães, árvores e luz da manhã; ilustração 2D com traço e sombreado dos storysheets; centro livre para personagens e interface; sem pessoas ou texto.”
- **Souzinha/Fernanda:** “Mesmo personagem do respectivo storysheet, mesma roupa, rosto, cabelo, mochila e linguagem 2D; corpo inteiro em três quartos, sorrindo, com lista de compras; fundo transparente.”
- **Dona Rosa:** “Feirante idosa simpática, pele morena, cabelo grisalho preso, blusa coral e avental azul, cesta de maçãs; mesmo estilo 2D dos storysheets; fundo transparente.”
- **Objetos:** “Cesta com quatro maçãs, cacho de bananas, pão e dinheiro em quadrantes separados; mesmo estilo 2D, fundo transparente.” Somente os três primeiros objetos foram aproveitados.

### Guia de regeneração da fase 2

- **Cenários:** padaria brasileira de bairro pela manhã; fachada, bancada com forno e caixa em arquivos separados. Clube de leitura escolar em outro arquivo. Ilustração 2D com contornos arredondados, sombras suaves e cores quentes compatíveis com Souzinha e Fernanda; composição horizontal com área central livre para sprites. Sem letras, números, notas ou pessoas incorporadas ao fundo.
- **Dona Bia:** padeira adulta acolhedora, cabelo castanho preso, avental azul sobre roupa coral; gerar as poses `falando` e `feliz` com rosto, roupa, proporção e iluminação idênticos, corpo inteiro e fundo transparente.
- **Professora Joana:** professora adulta do clube, cabelo escuro cacheado preso, cardigan lilás, blusa clara e saia azul; gerar `falando` e `feliz` no mesmo padrão de duas poses, corpo inteiro e fundo transparente.
- **Objetos:** um pão de queijo e uma caixa de entrega fechada em imagens separadas com fundo transparente. As quantidades e valores são renderizados pelo jogo para que a conta não dependa da imagem.

Os grupos de pães no forno e nas mesas são compostos pela interface com `pao-queijo.webp`; a terceira forma exibe um espaço pendente antes do acerto e seis pães depois. No clube, as três mesas só recebem seis pães cada após a resposta correta.

Para novas fases, gerar **uma pose correspondente para Souzinha e Fernanda** sempre que a ação do protagonista mudar. Manter os dois na mesma escala, com contorno, luz e paleta coerentes. Separar cenário, personagens e objetos; evitar texto embutido nas imagens. Revisar fidelidade visual, mãos, roupa, transparência e leitura em tela pequena antes de usar.

## Regras de progressão e dados

`vidaStages` é uma lista ordenada de fases. Cada fase tem ID estável, título, descrição, local, conquista, XP e uma sequência de diálogos e desafios. Cada desafio tem ID estável, enunciado, opções, resposta, pista, explicação e imagem. **Não renomear IDs publicados**, pois eles ligam respostas e conclusões no banco.

**Regra temporária para apresentação:** todas as fases publicadas estão abertas imediatamente, sem exigir conclusão da anterior ou passagem de dia. A antiga regra de uma fase inédita por dia está suspensa até nova decisão do idealizador. O aluno pode revisitar fases concluídas. A troca de protagonista depois da primeira conclusão não está disponível nesta versão.

`VidaStageCompletion` guarda aluno, fase, personagem, respostas (incluindo tentativas e tempo por resposta), quantidade de acertos, tempo total e data. A API `/api/student/games/vida-matematica` valida a sessão, a existência da fase e a ordem das respostas no servidor. Há uma conclusão por aluno/fase; o XP usa chave única. Os tempos informados pelo navegador são dados pedagógicos aproximados.

A migração `20261207190000_vida_matematica` foi aplicada ao banco configurado em 07/12/2026. Nenhum dado de aluno foi criado ou alterado durante esta entrega.

## Offline e PWA

O aplicativo já tem manifesto PWA. O service worker `public/sw-vida-matematica.js` atua na rota do Vida Matemática e guarda o HTML do jogo, recursos estáticos, imagens diretas das cinco fases, a trilha e o efeito de vitória após uma visita online. Os áudios em cache aceitam pedidos de reprodução por partes. O andamento e as respostas ficam em `localStorage`, separados pelo ID do aluno. Ao concluir offline, o jogo guarda um envio pendente e tenta sincronizar quando a conexão volta; há também botão manual. A conclusão só entra no XP oficial após confirmação do servidor. Ao sair da conta, o jogo limpa o armazenamento local e o cache desta aventura. Um dispositivo ainda não preparado online não consegue abrir o jogo offline.

**Limites:** o navegador pode apagar dados locais; a sincronização exige sessão válida. Esta primeira versão deve receber validação com aluno autenticado em celular, tablet e computador e ensaio real de desconexão/reconexão antes de uso em turma.

## Como acrescentar uma fase

1. Criar roteiro com título, descrição do desafio do dia, diálogos, 4 a 6 decisões interpretativas, pistas e explicações.
2. Adicionar a fase ao fim de `vidaStages` com IDs novos e estáveis. Conferir os cálculos e a ordem das respostas.
3. Gerar cenário, personagens secundários e poses equivalentes de Souzinha e Fernanda. Otimizar imagens para WebP e listar os arquivos nesta documentação.
4. Ligar as novas cenas ao mapa e ao motor de jogo; conferir acesso às fases publicadas, replay, offline, sincronização e XP.
5. Testar em largura de celular, tablet e desktop, inclusive com som desligado e movimento reduzido.

A interface atual executa as fases 1, 2, 3, 4 e 5. O mapa percorre o catálogo de fases; novas histórias ainda exigem roteiro, imagens, revisão pedagógica e inclusão no catálogo antes de aparecerem.
