import type { VidaStage } from "@/lib/vida-matematica";

/** Roteiro completo: os IDs publicados são estáveis para correção e histórico. */
export const vidaPhase2: VidaStage = {
  id: "padaria-02",
  title: "A encomenda da padaria",
  description: "Dona Bia precisa preparar pães de queijo para o clube de leitura. Leia a encomenda, confira o forno, ajude no pagamento e entregue a quantidade certa para cada mesa.",
  location: "Padaria e clube de leitura",
  badge: "Ajudante da Padaria",
  xp: 60,
  summary: "Você preparou 18 pães, conferiu R$ 36 no recibo, calculou R$ 4 de troco e entregou 6 por mesa.",
  scenes: [
    { id: "fachada", title: "Padaria do bairro", subtitle: "Uma encomenda precisa de ajuda", background: "padaria-fachada.webp" },
    { id: "forno", title: "Bancada e forno", subtitle: "Vamos conferir cada forma", background: "padaria-forno.webp" },
    { id: "caixa", title: "Caixa da padaria", subtitle: "Preço e troco na ponta do lápis", background: "padaria-caixa.webp" },
    { id: "clube", title: "Clube de leitura", subtitle: "O lanche chegou à escola", background: "clube-leitura.webp" },
  ],
  beats: [
    { type: "dialogue", scene: "fachada", speaker: "narrador", pose: "surpreso", text: "Em outra manhã, você passa pela padaria. Dona Bia olha uma encomenda e confere as formas vazias." },
    { type: "dialogue", scene: "fachada", speaker: "dona-bia", pose: "feliz", text: "Bom dia, {personagem}! O clube de leitura pediu pães de queijo para o lanche. Você pode me ajudar a entender o pedido?" },
    { type: "dialogue", scene: "fachada", speaker: "protagonista", pose: "falando", text: "Claro! Vou ler tudo antes de começar." },
    { type: "dialogue", scene: "fachada", speaker: "narrador", pose: "pensando", text: "Você abre o cartão da encomenda e lê cada informação com calma.", facts: ["3 mesas", "6 estudantes por mesa", "1 pão por estudante"] },
    { type: "challenge", id: "padaria-quantidade", scene: "fachada", speaker: "dona-bia", pose: "pensando", text: "Vamos descobrir quantos pães precisamos fazer.", prompt: "Quantos pães de queijo a padaria precisa preparar?", options: ["9 pães", "18 pães", "36 pães"], correct: 1, hint: "Há 3 grupos de 6 estudantes. Pense em 6 + 6 + 6.", explanation: "3 × 6 = 18 estudantes. Como cada um recebe 1 pão, precisamos de 18 pães.", item: "pao-queijo", facts: ["3 mesas", "6 estudantes por mesa", "1 pão por estudante"] },
    { type: "dialogue", scene: "fachada", speaker: "dona-bia", pose: "determinado", text: "Agora sabemos a quantidade certa. Vamos até o forno organizar as formas!" },

    { type: "dialogue", scene: "forno", speaker: "dona-bia", pose: "apontando", text: "Cada forma comporta 6 pães. Quantas formas precisamos para a encomenda inteira?" },
    { type: "dialogue", scene: "forno", speaker: "protagonista", pose: "pensando", text: "Vou separar os 18 pães em grupos de 6." },
    { type: "challenge", id: "padaria-formas", scene: "forno", speaker: "protagonista", pose: "pensando", text: "Olhe o tamanho de cada forma.", prompt: "Quantas formas de 6 pães são necessárias para preparar 18?", options: ["2 formas", "3 formas", "4 formas"], correct: 1, hint: "Conte de 6 em 6 até chegar a 18.", explanation: "6 + 6 + 6 = 18. Precisamos de 3 formas.", item: "pao-queijo", facts: ["Encomenda: 18 pães", "Capacidade: 6 por forma"] },
    { type: "dialogue", scene: "forno", speaker: "protagonista", pose: "preocupado", text: "Espere: as duas primeiras formas estão completas, mas vejo só 5 pães prontos na terceira." },
    { type: "dialogue", scene: "forno", speaker: "dona-bia", pose: "falando", text: "Você observou bem. O último ainda está assando. Vamos conferir quantos estão prontos agora." },
    { type: "challenge", id: "padaria-falta-um", scene: "forno", speaker: "protagonista", pose: "pensando", text: "Duas formas têm 6 pães prontos cada uma. A terceira tem 5.", prompt: "Quantos estão prontos e quantos ainda faltam?", options: ["17 prontos; falta 1", "18 prontos; não falta nenhum", "16 prontos; faltam 2"], correct: 0, hint: "Junte 6 + 6 + 5 e compare com a encomenda de 18.", explanation: "6 + 6 + 5 = 17. Falta 1 para completar os 18.", item: "pao-queijo", facts: ["Forma 1: 6 prontos", "Forma 2: 6 prontos", "Forma 3: 5 prontos"] },
    { type: "dialogue", scene: "forno", speaker: "dona-bia", pose: "feliz", text: "Pronto! O último saiu do forno. Agora podemos fechar a encomenda." },

    { type: "dialogue", scene: "caixa", speaker: "dona-bia", pose: "falando", text: "São 18 pães de queijo. Cada um custa R$ 2. Preciso anotar o valor no recibo.", facts: ["18 pães", "R$ 2 por pão"] },
    { type: "dialogue", scene: "caixa", speaker: "protagonista", pose: "pensando", text: "Vou calcular o preço da encomenda inteira." },
    { type: "challenge", id: "padaria-preco", scene: "caixa", speaker: "protagonista", pose: "pensando", text: "O recibo ainda está sem o total.", prompt: "Quanto custam os 18 pães de queijo?", options: ["R$ 20", "R$ 36", "R$ 40"], correct: 1, hint: "São 18 pães a R$ 2 cada. Você pode dobrar 18.", explanation: "18 × 2 = 36. O preço total é R$ 36.", item: "pao-queijo", facts: ["18 pães", "R$ 2 cada", "Total: ?"] },
    { type: "dialogue", scene: "caixa", speaker: "dona-bia", pose: "apontando", text: "O clube enviou duas notas de R$ 20 para pagar. Você pode conferir o troco?", facts: ["Total: R$ 36", "Pagamento: R$ 20 + R$ 20"] },
    { type: "dialogue", scene: "caixa", speaker: "protagonista", pose: "falando", text: "Primeiro junto as notas; depois comparo com o total do recibo." },
    { type: "challenge", id: "padaria-troco", scene: "caixa", speaker: "protagonista", pose: "pensando", text: "Duas notas de R$ 20 pagam a compra de R$ 36.", prompt: "Qual é o troco?", options: ["R$ 2", "R$ 4", "R$ 6"], correct: 1, hint: "Duas notas de R$ 20 somam R$ 40. Quanto falta de 36 para 40?", explanation: "20 + 20 = 40; 40 − 36 = 4. O troco é R$ 4.", item: "caixa-entrega", facts: ["Preço: R$ 36", "Pago: R$ 40", "Troco: ?"] },
    { type: "dialogue", scene: "caixa", speaker: "dona-bia", pose: "feliz", text: "Obrigada! Conta e troco conferidos. Pode levar os pães para o clube." },

    { type: "dialogue", scene: "clube", speaker: "narrador", pose: "surpreso", text: "Você chega ao clube de leitura. Há três mesas esperando o lanche.", facts: ["3 mesas", "18 pães para entregar"] },
    { type: "dialogue", scene: "clube", speaker: "professora-joana", pose: "feliz", text: "Que bom que chegou! Queremos repartir os 18 pães igualmente entre as 3 mesas." },
    { type: "dialogue", scene: "clube", speaker: "protagonista", pose: "falando", text: "Assim todos recebem a mesma quantidade." },
    { type: "challenge", id: "padaria-distribuicao", scene: "clube", speaker: "professora-joana", pose: "pensando", text: "Vamos dividir os pães sem deixar nenhuma mesa de fora.", prompt: "Quantos pães devem ir para cada mesa?", options: ["3 pães", "6 pães", "9 pães"], correct: 1, hint: "Distribua 18 em três grupos iguais. Quantos ficam em cada grupo?", explanation: "18 ÷ 3 = 6. Cada mesa recebe 6 pães.", item: "caixa-entrega", facts: ["18 pães", "3 mesas", "Mesma quantidade em cada mesa"] },
    { type: "dialogue", scene: "clube", speaker: "professora-joana", pose: "feliz", text: "Perfeito! São seis estudantes em cada mesa, então cada um recebe um pão.", facts: ["Mesa 1: 6", "Mesa 2: 6", "Mesa 3: 6"] },
    { type: "dialogue", scene: "clube", speaker: "protagonista", pose: "comemorando", text: "Encomenda conferida, pagamento resolvido e lanche entregue!" },
    { type: "dialogue", scene: "clube", speaker: "narrador", pose: "feliz", text: "Missão concluída. Você ajudou a padaria e garantiu um lanche igual para todos no clube de leitura." },
  ],
};
