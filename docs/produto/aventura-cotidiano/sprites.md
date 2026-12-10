# Biblioteca de sprites — Sousinha e Fernanda

A biblioteca inicial contém **24 sprites reutilizáveis**, doze de Sousinha e doze de Fernanda. Todos foram gerados com a ferramenta interna de imagem, usando os [storysheets oficiais](personagens.md) como referência de identidade. Os arquivos finais, com fundo transparente, estão em `public/games/vida-matematica/sprites/` no formato WebP (as dez poses iniciais em 700 × 1050 px; as poses `celular` e `pizza` preservam a proporção em 1024 × 1536 px). A prancha de referência não é usada diretamente na partida.

| Pose | Sousinha | Fernanda | Uso sugerido |
| --- | --- | --- | --- |
| `neutro` | [arquivo](../../../public/games/vida-matematica/sprites/keven-neutro.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-neutro.webp) | Escuta e pausa narrativa |
| `feliz` | [arquivo](../../../public/games/vida-matematica/sprites/keven-feliz.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-feliz.webp) | Encontro amistoso, etapa concluída |
| `confuso` | [arquivo](../../../public/games/vida-matematica/sprites/keven-confuso.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-confuso.webp) | Erro e pedido de pista |
| `pensando` | [arquivo](../../../public/games/vida-matematica/sprites/keven-pensando.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-pensando.webp) | Leitura e resolução de desafio |
| `falando` | [arquivo](../../../public/games/vida-matematica/sprites/keven-falando.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-falando.webp) | Fala do protagonista |
| `surpreso` | [arquivo](../../../public/games/vida-matematica/sprites/keven-surpreso.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-surpreso.webp) | Descoberta ou imprevisto |
| `preocupado` | [arquivo](../../../public/games/vida-matematica/sprites/keven-preocupado.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-preocupado.webp) | Conferência de dinheiro ou prazo |
| `determinado` | [arquivo](../../../public/games/vida-matematica/sprites/keven-determinado.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-determinado.webp) | Decisão e retomada da missão |
| `comemorando` | [arquivo](../../../public/games/vida-matematica/sprites/keven-comemorando.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-comemorando.webp) | Acerto e conclusão |
| `apontando` | [arquivo](../../../public/games/vida-matematica/sprites/keven-apontando.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-apontando.webp) | Mostrar item ou local do cenário |
| `celular` | [arquivo](../../../public/games/vida-matematica/sprites/keven-celular.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-celular.webp) | Consultar a loja online simulada na fase 4 |
| `pizza` | [arquivo](../../../public/games/vida-matematica/sprites/keven-pizza.webp) | [arquivo](../../../public/games/vida-matematica/sprites/fernanda-pizza.webp) | Segurar uma fatia na pizzaria da fase 5 |

## Contrato para o roteiro

Cada diálogo ou desafio em `src/lib/vida-matematica.ts` declara uma `pose` da lista `vidaPoses`. O motor escolhe o arquivo pelo personagem salvo e pela pose da cena, usando `vidaSprite(character, pose)`. Durante uma questão, a reação sobrescreve temporariamente a pose do roteiro: **acerto → `comemorando`**; **erro → `confuso`**. Ao avançar, a pose do roteiro volta a aparecer. Os sprites são carregados no cache do jogo para a partida offline.

O acerto dispara confete visual e uma sequência ascendente de três notas. O erro sacode brevemente a cena, mostra um flash vermelho curto e toca duas notas descendentes. O som vem ativado por padrão e começa após uma interação do aluno; o botão permite silenciá-lo. As animações são reduzidas ou omitidas quando o sistema pede menos movimento.

Para novas fases, usar primeiro essas doze poses. Uma ação exclusiva deve ser gerada com o mesmo padrão de identidade e arquivada em subpasta da fase. Se uma nova expressão passar a ser usada em muitas fases, incorporá-la à biblioteca para **ambos** os protagonistas, atualizar `vidaPoses`, o carregamento offline e esta tabela.

## Prompt de produção

Foi usada **uma chamada de geração por sprite**. Cada prompt seguiu este molde, com a ação específica da tabela abaixo:

> Use case: illustration-story. Asset type: single reusable full-body transparent game dialogue sprite. The first reference is the authoritative character storysheet; the second is the existing in-game render. Depict the EXACT SAME [character identity, skin, hair, clothing, backpack, socks and shoes]. Pose and expression: [action]. Three-quarter front view, full body including shoes, consistent proportions and scale across the entire sprite set, polished 2D cartoon linework and soft cel shading matching references. Isolated single character only. No shopping list or extra props, no floor, no shadow, no text, no watermark. Genuine fully transparent background. Do not redesign face, hair, outfit or backpack.

| Pose | Descrição da ação usada no prompt |
| --- | --- |
| `neutro` | Calm attentive neutral expression, arms relaxed at sides, standing ready to listen. |
| `feliz` | Bright happy smile, one hand lifted in a small friendly wave. |
| `confuso` | Puzzled confused expression with raised eyebrows, slight shrug, open palms. |
| `pensando` | Thoughtful expression, one hand on chin, eyes looking slightly upward. |
| `falando` | Speaking mid-dialogue, mouth naturally open, one hand gesturing conversationally. |
| `surpreso` | Pleasantly surprised expression, eyes wide, one hand slightly raised. |
| `preocupado` | Mildly worried but hopeful expression, hands loosely held together; child-friendly, no distress. |
| `determinado` | Confident determined expression, upright stance, one fist near chest. |
| `comemorando` | Joyful celebration after solving a math problem, both arms raised, broad smile, lively stance. |
| `apontando` | Engaged expression, one arm clearly pointing toward a nearby item to the right, other hand relaxed. |

A pose `celular` foi gerada para ambos os protagonistas na fase 4 com celular na mão, expressão atenta, uniforme e mochila fiéis aos storysheets, corpo inteiro e fundo transparente. A pose `pizza` foi gerada para ambos na fase 5 com uma fatia na mão, mantendo a identidade, roupa, mochila e transparência.

A geração usou o storysheet de cada personagem e o sprite de lista já criado como referências. Os PNGs resultantes foram convertidos para WebP com transparência preservada. A revisão comparou lado a lado cabelo, presilha, roupas, mochilas, proporções e clareza das poses.
