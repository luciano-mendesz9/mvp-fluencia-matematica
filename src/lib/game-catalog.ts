/** Banners ficam em src/assets/minigame-banners; o nome é estável para consumo pela vitrine. */
export const showcaseGames = [
  { id: "CONTRA_O_TEMPO", title: "Contra o Tempo", description: "Responda o máximo de questões possível antes que o tempo acabe.", bannerFileName: "contra-o-tempo.png" },
  { id: "TABUADA_FLASH", title: "Tabuada Flash", description: "Resolva expressões e pratique a tabuada de quatro jeitos diferentes.", bannerFileName: "tabuada-flash.png" },
  // { id: "CORRIDA_MATEMATICA", title: "Corrida Matemática", description: "Avance na corrida resolvendo desafios matemáticos.", bannerFileName: "corrida-matematica.png" },
  // { id: "TRILHA_DAS_FRACOES", title: "Trilha das Frações", description: "Avance pelo caminho resolvendo desafios de frações.", bannerFileName: "trilha-das-fracoes.png" },
  // { id: "DESAFIO_RELAMPAGO", title: "Desafio Relâmpago", description: "Pense rápido e pratique as quatro operações.", bannerFileName: "desafio-relampago.png" },
  // { id: "CACA_AS_FORMAS", title: "Caça às Formas", description: "Explore figuras e descubra suas características.", bannerFileName: "caca-as-formas.png" },
] as const;

export type ShowcaseGame = (typeof showcaseGames)[number];
export function gameTitle(id: string) { return showcaseGames.find(game => game.id === id)?.title ?? id.replaceAll("_", " "); }
