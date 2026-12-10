# Vida Matemática — fase 3: A horta da praça

**Estado:** fase implementada com cinco cenários, seis desafios e recursos visuais gerados. Como nas outras fases da apresentação, o acesso é imediato, sem esperar outro dia nem concluir as anteriores. Este documento guarda o roteiro e o padrão de produção; o texto executável está em `src/lib/vida-fase-03.ts`.

## Abertura

- **Título na tela:** A horta da praça
- **Descrição do desafio de hoje:** “A praça vai ganhar uma pequena horta. Leia o desenho do canteiro, descubra suas medidas, compre a corda certa e organize as mudas e bandeirinhas.”
- **Duração projetada:** 4 a 5 minutos de leitura e interação, sem espera artificial. São cinco cenários e seis problemas.
- **Protagonista:** Souzinha ou Fernanda, conforme a escolha já salva. `{personagem}` insere o nome nas falas.
- **Conquista:** Guardião da Horta. **XP:** 60 na primeira conclusão confirmada, seguindo as fases anteriores.
- **Objetivos:** reconhecer retângulo e triângulo; diferenciar contorno de espaço interno; calcular perímetro por soma, área por quadradinhos, quantidade de rolos, preço e grupos iguais.

### Dados fixos da história

O canteiro é um **retângulo de 5 m por 3 m**. Seu contorno mede **5 + 3 + 5 + 3 = 16 m**. Uma malha de quadrados de 1 m por 1 m ocupa **5 × 3 = 15 m²**; uma muda em cada quadrado exige **15 mudas**, já doadas pela associação do bairro. A corda é vendida em rolos de **4 m por R$ 7**: são **4 rolos**, **16 m** ao todo, por **R$ 28**. Uma folha quadrada cortada na diagonal rende **2 bandeirinhas triangulares**; **6 bandeirinhas** exigem **3 folhas**. No canteiro, **15 mudas** distribuídas em **3 fileiras iguais** resultam em **5 mudas por fileira**.

**Leitura pedagógica:** o contorno de 16 m e o espaço interno de 15 m² devem aparecer em representações diferentes. Não mostrar números nas ilustrações geradas; medidas, preços, malha, corda e respostas são camadas de interface legíveis no celular.

## Roteiro cena a cena

O aluno avança pelos diálogos. Em cada problema, uma resposta errada mantém a cena, mostra `confuso`, toca o efeito de erro e oferece a pista. A correta mostra `comemorando`, confete, som de acerto e explicação antes do próximo diálogo. A troca de local usa a transição narrativa em tela cheia, com o título indicado em cada cena. Ao fim, a trilha para e toca uma vez o som de vitória já usado no jogo.

### Cena 1 — Sala de projetos da escola (40–50 s)

**Transição:** “Sala de projetos” · “Uma ideia para a praça”. **Visual:** mesa com papel, régua e lápis. Na interface, um desenho sem medidas embutidas mostra um canteiro com lados de **5 m** e **3 m**. Formas geométricas alternativas aparecem como cartões, sem entregar a resposta pelo cenário.

**Sprites:** Professora Joana `falando` e `feliz` (já existentes); protagonista `surpreso`, `falando`, `pensando`.

| Ordem | Quem e pose | Diálogo ou ação |
| --- | --- | --- |
| 1 | Narrador · protagonista `surpreso` | “A turma quer cuidar de um espaço vazio da praça. Professora Joana espalha os desenhos sobre a mesa.” |
| 2 | Professora Joana · `falando` | “Bom dia, {personagem}! Seu Mauro mediu o terreno. O canteiro terá lados de 5 metros e 3 metros. Vamos entender o desenho antes de começar?” |
| 3 | Protagonista · `falando` | “Sim! Se eu reconhecer a forma, fica mais fácil planejar o resto.” |
| 4 | Narrador · protagonista `pensando` | “Você observa quatro lados retos. Os lados de frente têm o mesmo tamanho, e os cantos são retos.” |

**Desafio `horta-formato` — reconhecer a figura.** Pergunta: “Qual figura representa o canteiro de 5 m por 3 m?” **A)** Quadrado · **B)** Retângulo ✅ · **C)** Triângulo. **Pista:** “Os quatro cantos são retos, mas os lados vizinhos têm medidas diferentes.” **Acerto:** “É um retângulo: lados opostos são iguais, e 5 m é diferente de 3 m.” O cartão do retângulo recebe um contorno luminoso. **Depois:** protagonista `determinado`: “Agora quero conhecer o espaço de verdade.”

### Cena 2 — Canteiro vazio da praça (55–65 s)

**Transição:** “Praça do bairro” · “Medir por fora e por dentro”. **Visual:** área vazia com árvores, banco e caminho. Um retângulo de 5 por 3 quadrados aparece sobre o chão. A borda acende no primeiro problema; os quadrados internos acendem no segundo. Nenhuma decoração ou muda está colocada ainda.

**Sprites:** novo personagem Seu Mauro, responsável pela horta, `falando`, `apontando` e `feliz`; protagonista `apontando`, `pensando`, `feliz`.

| Ordem | Quem e pose | Diálogo ou ação |
| --- | --- | --- |
| 1 | Seu Mauro · `falando` | “Bem-vindos! Vamos passar uma corda em volta do canteiro para marcar onde ninguém deve pisar.” |
| 2 | Protagonista · `apontando` | “A corda fica na borda. Vejo dois lados de 5 metros e dois de 3 metros.” |

**Desafio `horta-contorno` — perímetro.** Pergunta: “Quantos metros de corda são necessários para contornar todo o canteiro?” **A)** 8 m · **B)** 15 m · **C)** 16 m ✅. **Pista:** “Percorra os quatro lados: 5 + 3 + 5 + 3.” **Acerto:** “O contorno mede 16 m. Somamos todos os lados, sem contar os quadrados de dentro.” A borda recebe destaque luminoso.

| Ordem | Quem e pose | Diálogo ou ação |
| --- | --- | --- |
| 3 | Seu Mauro · `apontando` | “A associação do bairro doou as mudas. Vamos pôr uma em cada quadrado de 1 metro por 1 metro dentro do canteiro.” |
| 4 | Protagonista · `pensando` | “São 5 quadrados em cada linha e 3 linhas. Preciso descobrir quantos espaços há ao todo.” |

**Desafio `horta-espaco` — área por malha.** Pergunta: “Quantos quadrados de 1 m² há dentro do canteiro?” **A)** 15 quadrados ✅ · **B)** 16 quadrados · **C)** 8 quadrados. **Pista:** “Conte 3 linhas com 5 quadrados em cada: 5 + 5 + 5.” **Acerto:** “5 × 3 = 15 quadrados de 1 m². Precisaremos de 15 mudas, uma por quadrado.” Os 15 espaços internos são destacados; a borda volta à cor normal. **Depois:** Seu Mauro `feliz`: “As 15 mudas estão reservadas. Falta comprar a corda.”

### Cena 3 — Loja de jardinagem (50–60 s)

**Transição:** “Loja de jardinagem” · “Comprar a medida certa”. **Visual:** prateleiras de plantas, ferramentas e rolos de corda. Cartões de interface mostram “1 rolo = 4 m” e “1 rolo = R$ 7”. O desenho dos rolos não contém números ou dinheiro gerados na imagem.

**Sprites:** nova personagem Dona Lina, atendente, `falando` e `feliz`; protagonista `falando`, `pensando`, `determinado`.

| Ordem | Quem e pose | Diálogo ou ação |
| --- | --- | --- |
| 1 | Dona Lina · `falando` | “Olá! Cada rolo tem 4 metros de corda e custa R$ 7. Quantos vocês precisam?” |
| 2 | Protagonista · `falando` | “Medimos 16 metros de contorno. Quero levar corda suficiente e saber o preço antes de pagar.” |
| 3 | Narrador · protagonista `pensando` | “Você compara os 16 metros do canteiro com os rolos de 4 metros e confere o preço de cada um.” |

**Desafio `horta-corda-compra` — medida e preço em duas etapas.** Pergunta: “Quantos rolos completam os 16 m e quanto custam juntos?” **A)** 3 rolos por R$ 21 · **B)** 4 rolos por R$ 28 ✅ · **C)** 4 rolos por R$ 32. **Pista:** “Conte 4 + 4 + 4 + 4 para os metros. Depois some R$ 7 quatro vezes.” **Acerto:** “4 rolos têm 16 m; 4 × R$ 7 = R$ 28.” Quatro rolos entram na sacola. **Depois:** Dona Lina `feliz`: “Pedido certo! As mudas doadas também estão separadas para vocês.” Protagonista `determinado`: “Agora vamos preparar as bandeirinhas.”

### Cena 4 — Oficina de cartazes (45–55 s)

**Transição:** “Oficina de cartazes” · “Uma folha vira duas bandeirinhas”. **Visual:** mesa de artes com papel colorido, tesoura escolar e um suporte. A interface mostra uma folha **quadrada** com uma diagonal e **dois triângulos** resultantes. Após o acerto, revela três folhas e seis bandeirinhas com animação de entrada.

**Sprites:** Professora Joana `falando` e `feliz`; protagonista `surpreso`, `pensando`, `apontando`.

| Ordem | Quem e pose | Diálogo ou ação |
| --- | --- | --- |
| 1 | Professora Joana · `falando` | “Vamos fazer seis bandeirinhas triangulares para mostrar que a horta está pronta.” |
| 2 | Protagonista · `surpreso` | “Uma folha quadrada cortada na diagonal vira duas bandeirinhas em forma de triângulo!” |
| 3 | Professora Joana · `falando` | “Isso mesmo. Quantas folhas quadradas devemos separar?” |

**Desafio `horta-bandeirinhas` — triângulos e grupos de dois.** Pergunta: “Se cada folha rende 2 triângulos, quantas folhas fazem 6 bandeirinhas?” **A)** 2 folhas · **B)** 3 folhas ✅ · **C)** 6 folhas. **Pista:** “Forme pares de bandeirinhas: 2 + 2 + 2.” **Acerto:** “Três folhas fazem seis triângulos. Cada folha quadrada foi dividida em dois.” Três folhas animadas tornam-se seis bandeirinhas. **Depois:** protagonista `apontando`: “Vamos levar as bandeirinhas e as mudas para a praça!”

### Cena 5 — Horta pronta para plantar (60–70 s)

**Transição:** “Horta da praça” · “Cada muda no seu lugar”. **Visual:** retorno à praça, agora com corda no contorno e suporte para as seis bandeirinhas. O chão mostra **três fileiras vazias**; as cinco marcações de cada uma só aparecem após a resposta. Então quinze mudas ocupam os espaços. A iluminação do cenário pode sugerir fim de tarde, distinguindo-o do canteiro vazio.

**Sprites:** Seu Mauro `falando` e `feliz`, Professora Joana `feliz`, protagonista `pensando`, `apontando`, `comemorando`.

| Ordem | Quem e pose | Diálogo ou ação |
| --- | --- | --- |
| 1 | Narrador · protagonista `surpreso` | “A corda está na borda. As seis bandeirinhas enfeitam o suporte. As quinze mudas esperam para ser plantadas.” |
| 2 | Seu Mauro · `falando` | “O canteiro tem três fileiras iguais. Vamos dividir as 15 mudas sem deixar espaço vazio nem colocar duas no mesmo lugar.” |
| 3 | Protagonista · `pensando` | “Vou repartir as mudas igualmente entre as três fileiras.” |

**Desafio `horta-fileiras` — divisão igual e conferência.** Pergunta: “Quantas mudas vão em cada uma das 3 fileiras?” **A)** 3 mudas · **B)** 5 mudas ✅ · **C)** 15 mudas. **Pista:** “Distribua 15 em 3 grupos iguais. Confira se 3 vezes sua resposta volta a 15.” **Acerto:** “15 ÷ 3 = 5; são 5 mudas em cada fileira. Conferindo: 3 × 5 = 15.” As mudas aparecem em três ondas de cinco.

| Ordem | Quem e pose | Diálogo ou ação |
| --- | --- | --- |
| 4 | Seu Mauro · `feliz` | “A corda cobriu os 16 metros de contorno e cada espaço recebeu uma muda.” |
| 5 | Professora Joana · `feliz` | “Vocês usaram formas, medidas e contas para transformar um desenho em uma horta de verdade!” |
| 6 | Protagonista · `comemorando` | “Missão concluída! Agora a praça tem uma horta para todos cuidarem.” |

**Tela final:** conquista **Guardião da Horta**; resumo dos 5 m por 3 m, 16 m de contorno e 15 mudas. A trilha para, o áudio de vitória toca uma vez e se encerra. A conclusão confirmada concede 60 XP uma única vez.

## Arte produzida e composição

| Recurso | Uso |
| --- | --- |
| `horta-sala-projetos.webp` | Sala escolar acolhedora, mesa de projetos livre para sobrepor o desenho geométrico. |
| `horta-praca-vazia.webp` | Praça de bairro antes da horta, área central livre para malha e contorno. |
| `horta-loja-jardinagem.webp` | Loja de plantas e ferramentas com espaço para cartões de preço. |
| `horta-oficina-cartazes.webp` | Oficina escolar com papel colorido, sem figuras com resposta pronta. |
| `horta-praca-pronta.webp` | Mesma praça reconhecível no fim de tarde, com corda e seis bandeirinhas; mudas continuam em camada separada. |
| `seu-mauro-falando.webp`, `seu-mauro-apontando.webp`, `seu-mauro-feliz.webp` | Adulto cuidador da praça; três poses consistentes, corpo inteiro, transparência. |
| `dona-lina-falando.webp`, `dona-lina-feliz.webp` | Atendente da loja; duas poses consistentes, corpo inteiro, transparência. |
| `corda-rolo.webp`, `muda.webp`, `bandeirinha.webp` | Objetos isolados para compor as quantidades na interface. |

As treze imagens acima foram geradas com a ferramenta de imagem, usando os storysheets e peças existentes como referências, convertidas para WebP e salvas em `public/games/vida-matematica/`. Para preservar continuidade, a imagem final da praça foi editada a partir da imagem da praça vazia; as outras cenas foram geradas separadamente. Os cinco sprites novos têm fundo transparente. Souzinha e Fernanda usam as dez poses equivalentes da biblioteca atual; a Professora Joana é reutilizada da fase 2. Texto, medidas, preços, malha e distribuição são componentes da interface, não partes fixas dos cenários. As cinco transições narrativas usam o sistema existente; o som da vitória e a trilha são os arquivos atuais.

**Diretriz de regeneração:** ilustração 2D não pixelada, contorno escuro arredondado, sombras suaves e cores alegres dos storysheets. Seu Mauro mantém cabelo e barba grisalhos, camisa verde, colete bege e calça azul nas três poses. Dona Lina mantém cabelo escuro cacheado preso, camisa amarela e avental verde-azulado nas duas poses. Todos os objetos são isolados com transparência. A praça pronta deve manter prédios, árvores, banco, caminho e canteiro da praça vazia, acrescentando corda, seis bandeirinhas e luz de fim de tarde. Evitar texto ou números gerados nas imagens.

**IDs publicados:** `horta-03` para a fase e os seis IDs de desafio acima. Não renomeá-los: respostas e conclusões persistidas os referenciam. O motor usa o mesmo salvamento local, envio pendente, correção no servidor e XP único das fases 1 e 2. As treze imagens entram na lista de preparação offline. A duração ainda é estimada; a leitura em dispositivos reais e a desconexão/reconexão precisam de validação com aluno autenticado antes do uso em turma.
