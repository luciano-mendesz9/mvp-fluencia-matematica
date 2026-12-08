import type { VidaStage } from "@/lib/vida-matematica";

/** Fase 3: os IDs são estáveis para histórico de respostas e XP. */
export const vidaPhase3: VidaStage = {
  id: "horta-03",
  title: "A horta da praça",
  description: "A praça vai ganhar uma pequena horta. Leia o desenho do canteiro, descubra suas medidas, compre a corda certa e organize as mudas e bandeirinhas.",
  location: "Escola, praça, loja e oficina",
  badge: "Guardião da Horta",
  xp: 60,
  summary: "Você planejou um retângulo de 5 m por 3 m, mediu 16 m de contorno, organizou 15 mudas e preparou seis bandeirinhas.",
  scenes: [
    { id: "projetos", title: "Sala de projetos", subtitle: "Uma ideia para a praça", background: "horta-sala-projetos.webp" },
    { id: "praca-vazia", title: "Praça do bairro", subtitle: "Medir por fora e por dentro", background: "horta-praca-vazia.webp" },
    { id: "loja", title: "Loja de jardinagem", subtitle: "Comprar a medida certa", background: "horta-loja-jardinagem.webp" },
    { id: "oficina", title: "Oficina de cartazes", subtitle: "Uma folha vira duas bandeirinhas", background: "horta-oficina-cartazes.webp" },
    { id: "praca-pronta", title: "Horta da praça", subtitle: "Cada muda no seu lugar", background: "horta-praca-pronta.webp" },
  ],
  beats: [
    { type: "dialogue", scene: "projetos", speaker: "narrador", pose: "surpreso", text: "A turma quer cuidar de um espaço vazio da praça. Professora Joana espalha os desenhos sobre a mesa." },
    { type: "dialogue", scene: "projetos", speaker: "professora-joana", pose: "neutro", text: "Bom dia, {personagem}! Seu Mauro mediu o terreno. O canteiro terá lados de 5 metros e 3 metros. Vamos entender o desenho antes de começar?", facts: ["Lado maior: 5 m", "Lado menor: 3 m"] },
    { type: "dialogue", scene: "projetos", speaker: "protagonista", pose: "falando", text: "Sim! Se eu reconhecer a forma, fica mais fácil planejar o resto." },
    { type: "dialogue", scene: "projetos", speaker: "narrador", pose: "pensando", text: "Você observa quatro lados retos. Os lados de frente têm o mesmo tamanho, e os cantos são retos." },
    { type: "challenge", id: "horta-formato", scene: "projetos", speaker: "protagonista", pose: "pensando", text: "Compare as medidas e os cantos do desenho.", prompt: "Qual figura representa o canteiro de 5 m por 3 m?", options: ["Quadrado", "Retângulo", "Triângulo"], correct: 1, hint: "Os quatro cantos são retos, mas os lados vizinhos têm medidas diferentes.", explanation: "É um retângulo: lados opostos são iguais, e 5 m é diferente de 3 m.", facts: ["4 lados retos", "Lados opostos iguais", "5 m por 3 m"] },
    { type: "dialogue", scene: "projetos", speaker: "protagonista", pose: "determinado", text: "Agora quero conhecer o espaço de verdade." },

    { type: "dialogue", scene: "praca-vazia", speaker: "seu-mauro", npcPose: "falando", pose: "neutro", text: "Bem-vindos! Vamos passar uma corda em volta do canteiro para marcar onde ninguém deve pisar." },
    { type: "dialogue", scene: "praca-vazia", speaker: "protagonista", pose: "apontando", text: "A corda fica na borda. Vejo dois lados de 5 metros e dois de 3 metros.", facts: ["5 m", "3 m", "5 m", "3 m"] },
    { type: "challenge", id: "horta-contorno", scene: "praca-vazia", speaker: "seu-mauro", npcPose: "apontando", pose: "pensando", text: "Precisamos medir a borda inteira, não o espaço de dentro.", prompt: "Quantos metros de corda são necessários para contornar todo o canteiro?", options: ["8 m", "15 m", "16 m"], correct: 2, hint: "Percorra os quatro lados: 5 + 3 + 5 + 3.", explanation: "O contorno mede 16 m. Somamos todos os lados, sem contar os quadrados de dentro.", item: "corda-rolo", facts: ["5 m + 3 m + 5 m + 3 m", "Corda apenas na borda"] },
    { type: "dialogue", scene: "praca-vazia", speaker: "seu-mauro", npcPose: "apontando", pose: "apontando", text: "A associação do bairro doou as mudas. Vamos pôr uma em cada quadrado de 1 metro por 1 metro dentro do canteiro." },
    { type: "dialogue", scene: "praca-vazia", speaker: "protagonista", pose: "pensando", text: "São 5 quadrados em cada linha e 3 linhas. Preciso descobrir quantos espaços há ao todo.", facts: ["5 quadrados por linha", "3 linhas", "1 muda por quadrado"] },
    { type: "challenge", id: "horta-espaco", scene: "praca-vazia", speaker: "protagonista", pose: "pensando", text: "Agora olhe para os quadrados de dentro, sem contar o contorno.", prompt: "Quantos quadrados de 1 m² há dentro do canteiro?", options: ["15 quadrados", "16 quadrados", "8 quadrados"], correct: 0, hint: "Conte 3 linhas com 5 quadrados em cada: 5 + 5 + 5.", explanation: "5 × 3 = 15 quadrados de 1 m². Precisaremos de 15 mudas, uma por quadrado.", item: "muda", facts: ["5 quadrados por linha", "3 linhas", "1 muda em cada espaço"] },
    { type: "dialogue", scene: "praca-vazia", speaker: "seu-mauro", npcPose: "feliz", pose: "feliz", text: "As 15 mudas estão reservadas. Falta comprar a corda." },

    { type: "dialogue", scene: "loja", speaker: "dona-lina", npcPose: "falando", pose: "neutro", text: "Olá! Cada rolo tem 4 metros de corda e custa R$ 7. Quantos vocês precisam?", facts: ["1 rolo = 4 m", "1 rolo = R$ 7"] },
    { type: "dialogue", scene: "loja", speaker: "protagonista", pose: "falando", text: "Medimos 16 metros de contorno. Quero levar corda suficiente e saber o preço antes de pagar." },
    { type: "dialogue", scene: "loja", speaker: "narrador", pose: "pensando", text: "Você compara os 16 metros do canteiro com os rolos de 4 metros e confere o preço de cada um." },
    { type: "challenge", id: "horta-corda-compra", scene: "loja", speaker: "dona-lina", npcPose: "falando", pose: "pensando", text: "Escolha a quantidade suficiente e o preço correspondente.", prompt: "Quantos rolos completam os 16 m e quanto custam juntos?", options: ["3 rolos por R$ 21", "4 rolos por R$ 28", "4 rolos por R$ 32"], correct: 1, hint: "Conte 4 + 4 + 4 + 4 para os metros. Depois some R$ 7 quatro vezes.", explanation: "4 rolos têm 16 m; 4 × R$ 7 = R$ 28.", item: "corda-rolo", facts: ["Canteiro: 16 m", "Cada rolo: 4 m", "Preço por rolo: R$ 7"] },
    { type: "dialogue", scene: "loja", speaker: "dona-lina", npcPose: "feliz", pose: "feliz", text: "Pedido certo! As mudas doadas também estão separadas para vocês." },
    { type: "dialogue", scene: "loja", speaker: "protagonista", pose: "determinado", text: "Agora vamos preparar as bandeirinhas." },

    { type: "dialogue", scene: "oficina", speaker: "professora-joana", pose: "neutro", text: "Vamos fazer seis bandeirinhas triangulares para mostrar que a horta está pronta." },
    { type: "dialogue", scene: "oficina", speaker: "protagonista", pose: "surpreso", text: "Uma folha quadrada cortada na diagonal vira duas bandeirinhas em forma de triângulo!" },
    { type: "dialogue", scene: "oficina", speaker: "professora-joana", pose: "pensando", text: "Isso mesmo. Quantas folhas quadradas devemos separar?" },
    { type: "challenge", id: "horta-bandeirinhas", scene: "oficina", speaker: "protagonista", pose: "pensando", text: "Cada folha vira dois triângulos.", prompt: "Se cada folha rende 2 triângulos, quantas folhas fazem 6 bandeirinhas?", options: ["2 folhas", "3 folhas", "6 folhas"], correct: 1, hint: "Forme pares de bandeirinhas: 2 + 2 + 2.", explanation: "Três folhas fazem seis triângulos. Cada folha quadrada foi dividida em dois.", item: "bandeirinha", facts: ["6 bandeirinhas", "2 triângulos por folha"] },
    { type: "dialogue", scene: "oficina", speaker: "protagonista", pose: "apontando", text: "Vamos levar as bandeirinhas e as mudas para a praça!" },

    { type: "dialogue", scene: "praca-pronta", speaker: "narrador", pose: "surpreso", text: "A corda está na borda. As seis bandeirinhas enfeitam o suporte. As quinze mudas esperam para ser plantadas." },
    { type: "dialogue", scene: "praca-pronta", speaker: "seu-mauro", npcPose: "falando", pose: "neutro", text: "O canteiro tem três fileiras iguais. Vamos dividir as 15 mudas sem deixar espaço vazio nem colocar duas no mesmo lugar." },
    { type: "dialogue", scene: "praca-pronta", speaker: "protagonista", pose: "pensando", text: "Vou repartir as mudas igualmente entre as três fileiras." },
    { type: "challenge", id: "horta-fileiras", scene: "praca-pronta", speaker: "seu-mauro", npcPose: "apontando", pose: "pensando", text: "As três fileiras precisam receber o mesmo número de mudas.", prompt: "Quantas mudas vão em cada uma das 3 fileiras?", options: ["3 mudas", "5 mudas", "15 mudas"], correct: 1, hint: "Distribua 15 em 3 grupos iguais. Confira se 3 vezes sua resposta volta a 15.", explanation: "15 ÷ 3 = 5; são 5 mudas em cada fileira. Conferindo: 3 × 5 = 15.", item: "muda", facts: ["15 mudas", "3 fileiras iguais"] },
    { type: "dialogue", scene: "praca-pronta", speaker: "seu-mauro", npcPose: "feliz", pose: "feliz", text: "A corda cobriu os 16 metros de contorno e cada espaço recebeu uma muda." },
    { type: "dialogue", scene: "praca-pronta", speaker: "professora-joana", pose: "feliz", text: "Vocês usaram formas, medidas e contas para transformar um desenho em uma horta de verdade!" },
    { type: "dialogue", scene: "praca-pronta", speaker: "protagonista", pose: "comemorando", text: "Missão concluída! Agora a praça tem uma horta para todos cuidarem." },
  ],
};
