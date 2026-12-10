# Vida Matemática — fase 2: A encomenda da padaria

**Estado:** fase implementada no jogo. **Regra temporária de apresentação:** acesso imediato, sem esperar o dia seguinte nem concluir a fase 1. O roteiro permanece como fonte de verdade para diálogos, cálculos e arte.

## Abertura da fase

- **Título:** A encomenda da padaria
- **Descrição na tela “Desafio de hoje”:** “Dona Bia precisa preparar pães de queijo para o clube de leitura. Leia a encomenda, confira o forno, ajude no pagamento e entregue a quantidade certa para cada mesa.”
- **Local:** padaria do bairro → clube de leitura da escola.
- **Protagonista:** Sousinha ou Fernanda, escolhido ao iniciar a primeira fase que o aluno jogar. Todas as falas usam `{personagem}` para inserir o nome, sem alterar a dificuldade.
- **Objetivos de aprendizagem:** extrair dados de uma encomenda, multiplicar grupos iguais, interpretar uma quantidade incompleta, calcular preço e troco, dividir igualmente e conferir o resultado.
- **Duração projetada:** 3min20s–4min50s para leitura e interação normais; não há espera artificial nem punição por demorar mais.
- **Conquista:** “Ajudante da Padaria”; **XP:** 60, uma única vez após confirmação do servidor.

### Dados que devem permanecer consistentes

A encomenda é de **18 pães de queijo**: **3 mesas × 6 estudantes**, com **1 pão por estudante**. Cada forma comporta **6 pães**; são necessárias **3 formas**. Duas formas prontas têm 6 pães cada; a terceira tem 5 prontos e 1 ainda assando, então há **17 prontos e falta 1**. Depois de pronto, o preço é **R$ 2 por pão**, total **R$ 36**. O pagamento é com **duas notas de R$ 20**, total R$ 40 e troco de **R$ 4**. Na escola, cada mesa recebe **6 pães**, sem sobra.

## Roteiro cena a cena

As falas abaixo orientam a cena; o texto executado pelo jogo está em `src/lib/vida-fase-02.ts`. Após cada resposta correta, o jogo mostra a explicação antes de avançar. Resposta errada mantém a cena, toca o efeito de erro, mostra `confuso` e oferece a pista, sem revelar imediatamente a alternativa correta.

### Cena 1 — A encomenda chega (45–55 s)

**Visual:** outra manhã. Fachada da padaria do bairro; transição curta de entrada para o balcão. Cartão de encomenda aparece como elemento interativo com os dados “3 mesas · 6 estudantes por mesa · 1 pão de queijo por estudante”. Esses dados devem ser texto da interface, não texto gerado dentro da imagem.

**Sprites:** protagonista `surpreso` na chegada, `falando` ao se oferecer para ajudar e `pensando` ao ler o cartão. Nova personagem Dona Bia, padeira, com poses `falando` e `feliz`.

| Ordem | Quem | Fala/ação exata |
| --- | --- | --- |
| 1 | Narrador | “Em outra manhã, você passa pela padaria. Dona Bia olha uma encomenda e confere as formas vazias.” |
| 2 | Dona Bia | “Bom dia, {personagem}! O clube de leitura pediu pães de queijo para o lanche. Você pode me ajudar a entender o pedido?” |
| 3 | Protagonista | “Claro! Vou ler tudo antes de começar.” |
| 4 | Narrador | “Você abre o cartão da encomenda e lê cada informação com calma.” O cartão mostra 3 mesas, 6 estudantes em cada uma e 1 pão para cada estudante. |

**Desafio `padaria-quantidade` — interpretar a encomenda.** Pergunta: “Quantos pães de queijo a padaria precisa preparar?” Alternativas: **A)** 9, **B)** 18 ✅, **C)** 36. Pista: “Há 3 grupos de 6 estudantes. Pense em 6 + 6 + 6.” Feedback de acerto: “3 × 6 = 18 estudantes; como cada um recebe 1 pão, a encomenda pede 18 pães.” Dona Bia: “Agora sabemos a quantidade certa. Vamos organizar as formas!” Protagonista muda para `comemorando` durante o acerto e depois `determinado`.

### Cena 2 — O forno e a forma incompleta (65–80 s)

**Visual:** bancada e forno da padaria. Três formas são mostradas: as duas primeiras com 6 pães prontos cada; a terceira com 5 prontos e um espaço marcado como “ainda assando”. O espaço deve parecer pendente, sem representar um pão pronto.

**Sprites:** protagonista `apontando` para as formas; `pensando` nos cálculos; `preocupado` ao notar a forma incompleta. Dona Bia `falando` e, depois da conferência, `feliz`.

| Ordem | Quem | Fala/ação exata |
| --- | --- | --- |
| 1 | Dona Bia | “Cada forma comporta 6 pães. Quantas formas precisamos para a encomenda inteira?” |
| 2 | Protagonista | “Vou separar os 18 pães em grupos de 6.” |

**Desafio `padaria-formas` — grupos iguais.** Pergunta: “Quantas formas de 6 pães são necessárias para preparar 18?” Alternativas: **A)** 2, **B)** 3 ✅, **C)** 4. Pista: “Conte de 6 em 6 até chegar a 18.” Feedback de acerto: “6 + 6 + 6 = 18. Precisamos de 3 formas.”

| Ordem | Quem | Fala/ação exata |
| --- | --- | --- |
| 3 | Protagonista | “Espere: as duas primeiras formas estão completas, mas vejo só 5 pães prontos na terceira.” |
| 4 | Dona Bia | “Você observou bem. O último ainda está assando. Vamos conferir quantos estão prontos agora.” |

**Desafio `padaria-falta-um` — quantidade parcial.** Pergunta: “Duas formas têm 6 pães prontos cada, e a terceira tem 5. Quantos estão prontos e quantos ainda faltam?” Alternativas: **A)** “17 prontos; falta 1” ✅, **B)** “18 prontos; não falta nenhum”, **C)** “16 prontos; faltam 2”. Pista: “Junte 6 + 6 + 5 e compare com a encomenda de 18.” Feedback de acerto: “6 + 6 + 5 = 17. Falta 1 para completar os 18.” Dona Bia: “Pronto! O último saiu do forno. Agora podemos fechar a encomenda.” Protagonista `comemorando` no acerto; o pão pendente aparece na terceira forma.

### Cena 3 — O caixa (60–75 s)

**Visual:** balcão da padaria com 18 pães já prontos em três formas; etiqueta de preço **R$ 2 por pão**. O recibo e duas notas de **R$ 20** são elementos de interface com números legíveis. Não usar ilustração de cédula gerada por IA como referência de valor monetário; o valor deve aparecer em texto claro.

**Sprites:** protagonista `feliz` ao ver a encomenda pronta, `pensando` no total e no troco. Dona Bia `falando`; depois `apontando` para o recibo.

| Ordem | Quem | Fala/ação exata |
| --- | --- | --- |
| 1 | Dona Bia | “São 18 pães de queijo. Cada um custa R$ 2. Preciso anotar o valor no recibo.” |
| 2 | Protagonista | “Vou calcular o preço da encomenda inteira.” |

**Desafio `padaria-preco` — multiplicação em comércio.** Pergunta: “Quanto custam os 18 pães de queijo?” Alternativas: **A)** R$ 20, **B)** R$ 36 ✅, **C)** R$ 40. Pista: “São 18 pães a R$ 2 cada. Você pode dobrar 18.” Feedback de acerto: “18 × 2 = 36. O preço total é R$ 36.” O recibo recebe “Total: R$ 36”.

| Ordem | Quem | Fala/ação exata |
| --- | --- | --- |
| 3 | Dona Bia | “O clube enviou duas notas de R$ 20 para pagar. Você pode conferir o troco?” |
| 4 | Protagonista | “Primeiro junto as notas; depois comparo com o total do recibo.” |

**Desafio `padaria-troco` — duas etapas.** Pergunta: “Duas notas de R$ 20 pagam uma compra de R$ 36. Qual é o troco?” Alternativas: **A)** R$ 2, **B)** R$ 4 ✅, **C)** R$ 6. Pista: “Duas notas de R$ 20 somam R$ 40. Quanto falta de 36 para 40?” Feedback de acerto: “20 + 20 = 40; 40 − 36 = 4. O troco é R$ 4.” Dona Bia: “Obrigada! Conta e troco conferidos. Pode levar os pães para o clube.” Protagonista `comemorando` no acerto e `determinado` ao sair.

### Cena 4 — Entrega no clube de leitura (55–70 s)

**Visual:** canto de leitura da escola, com três mesas no cenário. O jogo apresenta três grupos vazios antes da resposta; ao resolver o desafio, aparecem seis pães em cada grupo. Não mostrar a distribuição pronta antes da resposta.

**Sprites:** protagonista `apontando` para as mesas, depois `pensando`. Nova personagem Professora Joana com poses `falando` e `feliz`. Protagonista `comemorando` na conclusão.

| Ordem | Quem | Fala/ação exata |
| --- | --- | --- |
| 1 | Narrador | “Você chega ao clube de leitura. Há três mesas esperando o lanche.” |
| 2 | Professora Joana | “Que bom que chegou! Queremos repartir os 18 pães igualmente entre as 3 mesas.” |
| 3 | Protagonista | “Assim todos recebem a mesma quantidade.” |

**Desafio `padaria-distribuicao` — partilha igual.** Pergunta: “Quantos pães devem ir para cada mesa?” Alternativas: **A)** 3, **B)** 6 ✅, **C)** 9. Pista: “Distribua 18 em três grupos iguais. Quantos ficam em cada grupo?” Feedback de acerto: “18 ÷ 3 = 6. Cada mesa recebe 6 pães.” Professora Joana: “Perfeito! São seis estudantes em cada mesa, então cada um recebe um pão.”

| Ordem | Quem | Fala/ação exata |
| --- | --- | --- |
| 4 | Protagonista | “Encomenda conferida, pagamento resolvido e lanche entregue!” |
| 5 | Narrador | “Missão concluída. Você ajudou a padaria e garantiu um lanche igual para todos no clube de leitura.” |

**Tela final:** conquista “Ajudante da Padaria”, resumo “18 pães preparados · R$ 36 no recibo · R$ 4 de troco · 6 por mesa”. Ao confirmar, registrar a fase e 60 XP uma única vez. As fases disponíveis podem ser jogadas em qualquer ordem durante a apresentação.

## Direção visual, som e produção

### Sprites já existentes

Usar os [20 sprites da biblioteca](sprites.md). Em cada momento em que a pose do protagonista é citada, selecionar `keven-{pose}.webp` ou `fernanda-{pose}.webp` conforme a escolha salva. O mesmo roteiro e os mesmos dados servem para os dois. O fluxo padrão de reação continua: **acerto → `comemorando` + confete + som ascendente; erro → `confuso` + breve sacudida + som descendente**. Em seguida, voltar à pose indicada na cena. Som opcional e movimento reduzido continuam respeitados.

### Imagens produzidas e composição da interface

| Recurso | Descrição para geração |
| --- | --- |
| `padaria-fachada.webp` | Padaria de bairro em manhã clara, com espaço livre para personagem e painel de diálogo; mesma pintura 2D da feira. |
| `padaria-forno.webp` | Interior com forno e bancada; formas e pães interativos devem ser camadas separadas. |
| `padaria-caixa.webp` | Balcão com espaço para recibo e preço renderizados pela interface. |
| `clube-leitura.webp` | Ambiente escolar acolhedor com três mesas distintas e sem pães distribuídos na arte base; a quantidade de estudantes aparece no texto da interface. |
| `dona-bia-falando.webp`, `dona-bia-feliz.webp` | Padeira adulta, visual consistente nas duas poses; fundo transparente. |
| `professora-joana-falando.webp`, `professora-joana-feliz.webp` | Professora do clube, visual consistente nas duas poses; fundo transparente. |
| `pao-queijo.webp`, `caixa-entrega.webp` | Objetos isolados usados nas perguntas; quantidades e valores são cartões de texto da interface. |

**Texto e valores monetários são componentes da interface.** Gerar as imagens sem números embutidos, para evitar valores incorretos e permitir leitura acessível. Usar os storysheets e os sprites da primeira fase como referências para linha, cor, luz e proporção. Não é necessário gerar novos sprites de Sousinha e Fernanda para esta fase: as dez poses reutilizáveis de cada um cobrem o roteiro. Se uma ação exclusiva for desejada, gerar **as duas versões correspondentes**.

**Som e transição:** a música instrumental fornecida pelo idealizador toca em loop nas fases 1 e 2, com volume reduzido e botão para ligar/desligar. Os efeitos de acerto e erro continuam distintos. Uma vinheta em tela cheia anuncia o título e subtítulo do próximo cenário; com movimento reduzido, a troca é breve e sem animação. Sons ambientes exclusivos de cada local ainda não foram produzidos.

## Dados pedagógicos a registrar

Por desafio, a entrega registra ID estável, alternativa escolhida em cada tentativa e tempo aproximado. O erro mostra a pista; por isso, tentativas erradas indicam que ela foi exibida, mas não há campo separado de “uso da pista”. Categorias pedagógicas para análise futura: `interpretacao-do-enunciado`, `grupos-iguais`, `quantidade-parcial`, `multiplicacao-preco`, `dinheiro-troco` e `divisao-igualitaria`; elas ainda não são persistidas. Conclusão e XP são registrados uma vez por aluno. Não usar tempo como único indicador de aprendizagem.

## Checagem de produção e apresentação

- Conferir que todos os números do roteiro são consistentes: 3 × 6 = 18; 6 + 6 + 5 = 17; 18 × 2 = 36; 40 − 36 = 4; 18 ÷ 3 = 6.
- Validar leitura e tamanho das opções no celular, tablet e computador; símbolos e valores devem ser lidos por tecnologia assistiva.
- Preparar imagens, som e fase para offline antes da partida. A conclusão offline fica pendente até sincronizar.
- Confirmar que as duas fases aparecem abertas para a apresentação e que a conclusão e o XP de cada uma são independentes.
