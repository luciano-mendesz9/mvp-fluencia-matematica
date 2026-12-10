# Fase 5 — Pizza para três

## Missão

Sousinha ou Fernanda encontra **Lia** e **Ravi** na pizzaria do bairro. Os três escolhem duas pizzas, repartem as fatias e dividem a conta por igual. A duração prevista é de **3 a 5 minutos**, conforme a leitura e as tentativas. A abertura apresenta título, descrição e conquista **Mestre das Fatias**. A primeira conclusão confirmada vale 60 XP. Durante a apresentação, a fase aparece aberta como as demais.

## Cenas, diálogos e problemas

O roteiro exato, com cada fala, pose, pista e explicação, está em [`vida-fase-05.ts`](../../../src/lib/vida-fase-05.ts). As quatro transições usam a vinheta narrativa existente, com nome e subtítulo do destino.

| Cena | O que acontece | Desafios |
| --- | --- | --- |
| Chegada à pizzaria | Narrador apresenta o encontro. Lia convida `{personagem}`; Ravi propõe dividir a conta igualmente. O protagonista aceita conferir as fatias e o preço. | Preparação da interpretação. |
| Balcão da pizzaria | O cardápio informa que cada pizza tem **6 fatias iguais** e custa **R$ 36**. Lia pergunta pela metade. Ravi pergunta quanto representam duas fatias. O grupo decide pedir duas pizzas. | `3/6 = 1/2`; `2/6 = 1/3`. |
| Mesa dos amigos | As duas pizzas chegam. Lia pede que contem as fatias. Ravi propõe três pratos iguais. Lia compara a porção de cada amigo com o pedido inteiro. | `6 + 6 = 12`; `12 ÷ 3 = 4`; `4/12 = 1/3`. |
| Caixa da pizzaria | O recibo traz **2 × R$ 36 = R$ 72**, sem outros itens. O protagonista propõe três partes iguais. Após o pagamento simulado, os amigos conferem fatias e valores. | `72 ÷ 3 = R$ 24`; conferência `3 × 24 = R$ 72`. |

Os **seis desafios** usam IDs estáveis: `pizza-metade`, `pizza-terco`, `pizza-total-fatias`, `pizza-divisao-fatias`, `pizza-fracao-pedido` e `pizza-divisao-conta`. Cada um tem três alternativas, pista depois de erro e explicação depois de acerto. Preservar IDs e ordem após publicar, pois respostas e conclusões são registradas com eles.

Os dados numéricos são renderizados pela interface, não pela arte gerada. `PizzaVisual` desenha círculos com **seis partes iguais** e destaca três, duas ou quatro partes somente após a resposta correta; também mostra três pratos com quatro fatias e três parcelas de R$ 24. A pizza ilustrada é objeto narrativo. Assim, erros ocasionais de traço na arte não mudam o enunciado matemático.

## Arte e continuidade

Todas as peças finais são WebP em `public/games/vida-matematica/`. Os sprites têm fundo transparente. A direção é ilustração 2D sem pixel art, contorno arredondado, cores quentes e sombreado suave dos [storysheets oficiais](personagens.md).

| Arquivos | Uso |
| --- | --- |
| `pizzaria-fachada.webp`, `pizzaria-cardapio.webp`, `pizzaria-mesa.webp`, `pizzaria-caixa.webp` | Quatro cenários horizontais, sem pessoas nem texto legível. |
| `sprites/keven-pizza.webp`, `sprites/fernanda-pizza.webp` | Poses equivalentes de Sousinha e Fernanda com uma fatia; identidade e roupas referenciadas nos storysheets. |
| `lia-falando.webp`, `lia-feliz.webp` | Amiga Lia: pele escura, dois coques altos com laços lilás, jaqueta clara, camiseta lilás e mochila verde-água. |
| `ravi-falando.webp`, `ravi-feliz.webp` | Amigo Ravi: pele morena clara, cabelo escuro de lado, óculos redondos verdes, moletom coral e mochila verde. |
| `pizza-inteira.webp` | Pizza sobre tábua, cortada em seis partes, usada como objeto dos desafios. |

As novas poses `pizza` entram na biblioteca dos dois protagonistas e na lista de arquivos offline. Lia e Ravi têm sprite de fala e de comemoração; os dois aparecem juntos na cena e mudam de expressão após um acerto. A trilha, os efeitos de acerto/erro, o confete e o som de conclusão seguem o padrão das fases anteriores.

**Prompts de produção:** os cenários foram pedidos como pizzaria brasileira de bairro, fachada, balcão, mesa e caixa em ilustração horizontal 2D, sem pessoas ou texto. As poses de Sousinha e Fernanda usaram os respectivos storysheets como referências de identidade e pediram personagem isolado segurando uma fatia, fundo transparente. Lia e Ravi foram criados como personagens originais do mesmo universo; a segunda pose de cada um foi gerada a partir da primeira, mudando expressão e gesto. A pizza isolada foi pedida com seis fatias iguais e transparência. Conferir continuidade dos personagens e legibilidade em celular antes de substituir qualquer peça.

### Conjunto de prompts para repetir a produção

1. **Quatro fundos, um por local:** “Cena horizontal 16:9 de pizzaria brasileira de bairro para jogo infantil, ilustração 2D pintada à mão, contornos escuros arredondados, sombreado suave, paleta laranja, verde-água e creme, área central livre para sprites, sem pessoas, letras, números ou marca.” Variar apenas o local: fachada acolhedora ao entardecer; balcão com forno e cardápio sem letras; mesa redonda com duas pizzas de seis fatias; caixa com recibo em branco.
2. **Sousinha e Fernanda:** “Editar o storysheet oficial do personagem para criar um único sprite de corpo inteiro em três quartos, feliz, segurando uma pequena fatia de pizza e gesticulando; preservar exatamente rosto, cabelo, roupa, mochila, meias e tênis; contorno e luz do storysheet; fundo realmente transparente, sem cenário ou outros personagens.” Gerar um arquivo para cada referência.
3. **Lia e Ravi:** “Criar um amigo de aproximadamente 11 anos, corpo inteiro, estilo 2D e proporções dos storysheets, sorrindo e falando, uma mão levantada, fundo transparente.” Fixar para Lia pele escura, dois coques altos com laços lilás, camiseta lilás, jaqueta branca, bermuda azul e mochila verde-água; para Ravi pele morena clara, cabelo escuro de lado, óculos redondos verde-água, moletom coral, bermuda escura e mochila verde. Editar cada pose `falando` para `feliz` preservando todos esses traços e mudando apenas gesto e expressão.
4. **Objeto:** “Uma pizza brasileira inteira sobre tábua, vista levemente de cima, cortada em exatamente seis fatias triangulares iguais, ilustração 2D com contorno arredondado e sombreado suave, objeto isolado, fundo transparente, sem texto.”

## Integração

A fase é o quinto item de `vidaStages`. O mapa mostra sua capa em preto e branco até a conclusão, como nas demais fases. O progresso local, a correção da API, XP, sincronização posterior e pré-carga do PWA usam o mesmo fluxo das fases 1 a 4. A divisão da conta é apenas parte da história do jogo; não há cobrança real.
