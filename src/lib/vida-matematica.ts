import { vidaPhase2 } from "@/lib/vida-fase-02";
import { vidaPhase3 } from "@/lib/vida-fase-03";
import { vidaPhase4 } from "@/lib/vida-fase-04";
import { vidaPhase5 } from "@/lib/vida-fase-05";

export type VidaCharacter = "keven" | "fernanda";
export const vidaPoses = ["neutro", "feliz", "confuso", "pensando", "falando", "surpreso", "preocupado", "determinado", "comemorando", "apontando", "celular", "pizza"] as const;
export type VidaPose = (typeof vidaPoses)[number];
export const vidaSpriteFiles = (["keven", "fernanda"] as const).flatMap(character => vidaPoses.map(pose => `sprites/${character}-${pose}.webp`));
export function vidaSprite(character: VidaCharacter, pose: VidaPose) { return `/games/vida-matematica/sprites/${character}-${pose}.webp`; }
export type VidaAnswer = { challengeId: string; choice: number; elapsedMs: number };
export type VidaSpeaker = "narrador" | "protagonista" | "feirante" | "dona-bia" | "professora-joana" | "seu-mauro" | "dona-lina" | "lia" | "ravi";
export type VidaNpcPose = "falando" | "apontando" | "feliz";
export type VidaBeat =
  | { type: "dialogue"; speaker: VidaSpeaker; text: string; pose: VidaPose; scene?: string; facts?: string[]; npcPose?: VidaNpcPose }
  | { type: "challenge"; id: string; speaker: VidaSpeaker; text: string; prompt: string; options: string[]; correct: number; hint: string; explanation: string; item?: string; pose: VidaPose; scene?: string; facts?: string[]; npcPose?: VidaNpcPose };
export type VidaScene = { id: string; title: string; subtitle: string; background: string };
export type VidaStage = { id: string; title: string; description: string; location: string; scenes: VidaScene[]; beats: VidaBeat[]; xp: number; badge: string; summary: string };

export const vidaStages: VidaStage[] = [
  { id: "feira-01", title: "A lista da feira", description: "Ajude a comprar os ingredientes do lanche sem gastar mais que R$ 30.", location: "Feira do bairro", scenes: [{ id: "feira", title: "Feira do bairro", subtitle: "A aventura começa entre as barracas", background: "feira-cenario.webp" }], xp: 60, badge: "Explorador da Feira", summary: "Você interpretou a lista, calculou os preços e conferiu o troco.", beats: [
    { type: "dialogue", speaker: "narrador", text: "É manhã de feira. As barracas já estão abertas, e o cheiro de pão fresco está no ar.", pose: "surpreso" },
    { type: "dialogue", speaker: "protagonista", text: "Tenho R$ 30 e uma missão: comprar 4 maçãs, 1 cacho de bananas e 1 pão. Preciso conferir os preços antes de escolher.", pose: "falando" },
    { type: "dialogue", speaker: "feirante", text: "Bom dia! Cada maçã custa R$ 3. Você pode escolher quantas levar.", pose: "feliz" },
    { type: "challenge", id: "macas-total", speaker: "feirante", text: "A lista pede 4 maçãs. Vamos separar as frutas!", prompt: "Quanto custam as 4 maçãs juntas?", options: ["R$ 7", "R$ 12", "R$ 16"], correct: 1, hint: "São 4 maçãs a R$ 3 cada. Você pode somar 3 + 3 + 3 + 3.", explanation: "4 × 3 = 12. As maçãs custam R$ 12.", item: "macas", pose: "pensando" },
    { type: "dialogue", speaker: "protagonista", text: "As maçãs já estão na cesta. Ainda preciso das bananas e do pão.", pose: "feliz" },
    { type: "dialogue", speaker: "feirante", text: "O cacho de bananas custa R$ 8. O pão da barraca ao lado custa R$ 6.", pose: "apontando" },
    { type: "challenge", id: "lista-itens", speaker: "protagonista", text: "Vou reler a lista para não esquecer nada.", prompt: "Quais produtos ainda faltam comprar?", options: ["Só o pão", "Bananas e pão", "Maçãs e bananas"], correct: 1, hint: "As 4 maçãs já foram compradas. Veja os outros dois itens da lista.", explanation: "Faltam o cacho de bananas e o pão.", item: "bananas", pose: "pensando" },
    { type: "dialogue", speaker: "narrador", text: "Você encontra o cacho de bananas e segue até a barraca de pães. Agora é hora de conferir o orçamento.", pose: "determinado" },
    { type: "challenge", id: "total-compra", speaker: "protagonista", text: "Maçãs: R$ 12. Bananas: R$ 8. Pão: R$ 6.", prompt: "Qual é o valor total da compra?", options: ["R$ 20", "R$ 24", "R$ 26"], correct: 2, hint: "Some primeiro 12 + 8. Depois acrescente 6.", explanation: "12 + 8 + 6 = 26. A compra custa R$ 26.", item: "pao", pose: "pensando" },
    { type: "dialogue", speaker: "feirante", text: "Você me entregou R$ 30. Vou separar seu troco.", pose: "preocupado" },
    { type: "challenge", id: "troco", speaker: "feirante", text: "A compra custou R$ 26 e você pagou com R$ 30.", prompt: "Quanto deve receber de troco?", options: ["R$ 3", "R$ 4", "R$ 6"], correct: 1, hint: "Pense quanto falta de 26 para chegar a 30.", explanation: "30 − 26 = 4. O troco é R$ 4.", item: "feira", pose: "pensando" },
    { type: "dialogue", speaker: "narrador", text: "Antes de ir embora, você confere a sacola: quatro maçãs, um cacho de bananas e um pão. Tudo certo!", pose: "determinado" },
    { type: "challenge", id: "conferencia", speaker: "protagonista", text: "A lista foi completada e ainda sobraram R$ 4.", prompt: "O que mostra que a missão foi concluída?", options: ["Comprei todos os itens e fiquei dentro de R$ 30", "Comprei só as maçãs", "Gastei exatamente R$ 30"], correct: 0, hint: "Confira os itens da lista e compare R$ 26 com o limite de R$ 30.", explanation: "Todos os itens foram comprados por R$ 26, dentro do orçamento.", item: "feira", pose: "determinado" },
    { type: "dialogue", speaker: "feirante", text: "Muito bem! Você leu a lista, fez as contas e conferiu tudo. Até a próxima missão!", pose: "comemorando" },
  ] },
  vidaPhase2,
  vidaPhase3,
  vidaPhase4,
  vidaPhase5,
];

export function vidaDay(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Fortaleza", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const value = (type: string) => parts.find(part => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}
export function stageAvailable(index: number, completed: { stageId: string; completedAt: string }[], now = new Date()) {
  void completed; void now;
  return !!vidaStages[index];
}
export function gradeVida(stage: VidaStage, answers: VidaAnswer[]) {
  const challenges = stage.beats.filter((beat): beat is Extract<VidaBeat, { type: "challenge" }> => beat.type === "challenge");
  if (!Array.isArray(answers) || answers.length < challenges.length || answers.length > 40) throw new Error("Respostas incompletas.");
  let challengeIndex = 0;
  for (const answer of answers) {
    const challenge = challenges[challengeIndex];
    if (!challenge || !Number.isInteger(answer.choice) || answer.choice < 0 || answer.choice >= challenge.options.length || !Number.isInteger(answer.elapsedMs) || answer.elapsedMs < 0 || answer.elapsedMs > 3600000) throw new Error("Resposta inválida.");
    if (answer.challengeId !== challenge.id) throw new Error("Respostas fora da ordem da história.");
    if (answer.choice === challenge.correct) challengeIndex++;
  }
  if (challengeIndex !== challenges.length) throw new Error("Conclua todos os desafios antes de enviar.");
  return { correctCount: challenges.length, totalMs: answers.reduce((sum, item) => sum + item.elapsedMs, 0) };
}
