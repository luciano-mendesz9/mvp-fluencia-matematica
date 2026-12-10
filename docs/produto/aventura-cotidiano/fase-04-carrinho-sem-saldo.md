# Fase 4 — O carrinho sem saldo

## Proposta e ritmo

Missão de interpretação de problema cotidiano para o 5º ano, com duração estimada de **3 a 5 minutos**, conforme o ritmo de leitura e as tentativas. Souzinha ou Fernanda ajuda a Professora Joana a comprar lápis para quatro equipes. A loja e o aplicativo de saldo são **simulações narrativas**: não há conta bancária, compra real ou lançamento de saldo. A professora decide e autoriza o crédito. A subtração com resultado negativo representa somente quanto faltaria se o pagamento fosse tentado; o app bloqueia a compra antes disso.

O desafio de hoje é anunciado com título e descrição antes da partida. A conquista é **Guardião do Orçamento**; a primeira conclusão confirmada rende 60 XP. Para a apresentação, esta e as outras fases estão abertas no mapa sem espera diária.

## Roteiro e cenas

| Cena | Cenário | Acontecimento, falas e ação | Desafio |
| --- | --- | --- | --- |
| Sala de aula | `compra-sala-aula.webp` | Quatro equipes querem terminar cartazes. Joana diz que cada equipe precisa de três lápis e pede a `{personagem}` que confira a necessidade. O protagonista aceita. | Interpretar a necessidade antes da compra. |
| Sala de informática | `compra-sala-informatica.webp` | O protagonista abre a loja simulada, vê pacotes com quatro lápis, coloca três no carrinho e pergunta se bastam. Depois, vê R$ 12 por pacote. Joana lembra de calcular o total. | `3 × 4 = 12` lápis; `3 × R$ 12 = R$ 36`. |
| Caixa da loja online | `compra-caixa-digital.webp` | O app mostra R$ 20 de saldo e um pedido de R$ 36. A tela bloqueia o pagamento. `{personagem}` pergunta o significado de uma conta abaixo de zero; Joana distingue o resultado hipotético do valor que precisa acrescentar. O protagonista decide avisá-la. | `20 − 36 = −16`; faltam `36 − 20 = 16` reais. |
| Mesa da professora | `compra-mesa-professora.webp` | Joana autoriza acrescentar R$ 20 do orçamento escolar no app simulado. `{personagem}` vê o novo saldo de R$ 40, confere a sobra e Joana autoriza concluir o pedido. | `20 + 20 = 40`; `40 − 36 = 4` reais de saldo. |
| Sala de aula, entrega | `compra-entrega-sala.webp` | A caixa chega com três pacotes e doze lápis. O protagonista divide a entrega igualmente entre quatro equipes. Joana recapitula quantidade, preço, saldo e autorização. O personagem comemora. | `12 ÷ 4 = 3` lápis por equipe; conferência `4 × 3 = 12`. |

O catálogo em [`vida-fase-04.ts`](../../../src/lib/vida-fase-04.ts) contém **26 batidas** com o diálogo exato, fala do narrador, pergunta, três alternativas, resposta correta, pista e explicação. As transições entre os cinco cenários usam a vinheta narrativa em tela cheia já existente, com o título e subtítulo do destino. O acerto troca o sprite para comemoração, solta confete e toca o efeito de acerto; o erro usa pose confusa, animação e efeito de erro. O áudio de conclusão interrompe a trilha após o último diálogo, como nas fases anteriores.

## Identificadores pedagógicos

| ID estável | Habilidade | Correta | Ideia da pista |
| --- | --- | --- | --- |
| `compra-lapis-total` | Multiplicar quantidade | 12 lápis | `4 + 4 + 4` |
| `compra-preco-total` | Multiplicar preço | R$ 36 | `12 + 12 + 12` |
| `compra-saldo-negativo` | Interpretar número negativo | −R$ 16 | Ultrapassar zero em R$ 16 |
| `compra-valor-faltante` | Subtrair para achar a falta | R$ 16 | `36 − 20` |
| `compra-saldo-final` | Subtrair após crédito autorizado | R$ 4 | `40 − 36` |
| `compra-divisao-equipes` | Dividir igualmente | 3 lápis | Conferir com `4 × 3` |

Manter esses IDs quando a fase for publicada: eles relacionam as respostas e conclusões salvas no servidor. A ordem dos desafios também importa para a correção. Todos os valores monetários são exibidos como texto da interface, evitando algarismos imprecisos dentro de imagens geradas.

## Arte gerada e direção visual

Os cinco cenários, os dois objetos e as duas poses novas foram gerados em ilustração **2D sem pixel art**, com contorno arredondado, cores quentes e sombra suave, seguindo os [storysheets de Souzinha e Fernanda](personagens.md). Os cenários são horizontais e deixam espaço para os sprites sobrepostos; telas e placas não contêm letras ou valores. Imagens finais WebP em `public/games/vida-matematica/`:

| Arquivos | Uso |
| --- | --- |
| `compra-sala-aula.webp`, `compra-sala-informatica.webp`, `compra-caixa-digital.webp`, `compra-mesa-professora.webp`, `compra-entrega-sala.webp` | Cinco locais/estados da história; a entrega retoma a mesma sala de aula. |
| `sprites/keven-celular.webp`, `sprites/fernanda-celular.webp` | Poses equivalentes, de corpo inteiro, segurando celular; mesmas roupas, cabelo e mochilas das referências. |
| `pacote-lapis.webp` | Objeto transparente com quatro lápis visíveis; o jogo compõe três pacotes no carrinho. |
| `caixa-entrega-escola.webp` | Caixa transparente usada na conclusão da compra e na distribuição. |
| `professora-joana-falando.webp`, `professora-joana-feliz.webp` | NPC já criado para a fase 2 e reutilizado com o mesmo estilo. |

Para regenerar: usar os storysheets oficiais como referência de identidade, e os fundos anteriores como referência de linguagem visual. Pedir cenas brasileiras de escola com área central livre e sem texto; personagens separados do fundo e fundo realmente transparente; objetos isolados também transparentes. O sprite `celular` foi integrado à biblioteca dos dois protagonistas e ao pré-cache offline. Revisar as mãos, o telefone, as roupas, a transparência e a leitura em tela pequena antes de substituir arquivos.

## Implementação

A fase entra como quarto item em `vidaStages`, portanto aparece no mapa compacto e na seleção de missão automaticamente. O componente `ShoppingVisual` mostra três pacotes, a conta e um estado de pagamento bloqueado; oculta a resposta até o acerto. Na divisão, mostra quatro equipes e revela três lápis por equipe após a resposta correta. As cenas, objetos, sprites e áudios são incluídos na preparação offline do PWA. O progresso usa o mesmo armazenamento local separado por aluno e a mesma API de conclusão validada no servidor das fases anteriores.
