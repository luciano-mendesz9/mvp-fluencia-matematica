import { PrismaClient, type QuestionDifficulty } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL ?? "" }) });

type SeedQuestion = {
  prompt: string;
  topic: string;
  difficulty: QuestionDifficulty;
  options: [string, string, string, string];
  correctOption: number;
};

const questions: SeedQuestion[] = [
  { prompt: "Qual é o arredondamento de 48.735 para a unidade de milhar mais próxima?", topic: "Números naturais", difficulty: "EASY", options: ["48.000", "49.000", "48.700", "50.000"], correctOption: 1 },
  { prompt: "Quanto é 7,2 + 3,85?", topic: "Adição de decimais", difficulty: "EASY", options: ["10,05", "10,95", "11,05", "11,85"], correctOption: 2 },
  { prompt: "Quanto é 15,6 − 8,47?", topic: "Subtração de decimais", difficulty: "MEDIUM", options: ["7,13", "7,23", "6,13", "8,13"], correctOption: 0 },
  { prompt: "Uma turma tem 28 alunos. Três quartos deles participaram de uma brincadeira. Quantos alunos participaram?", topic: "Fração de uma quantidade", difficulty: "MEDIUM", options: ["7", "14", "21", "24"], correctOption: 2 },
  { prompt: "Qual fração é equivalente a 2/3?", topic: "Frações equivalentes", difficulty: "EASY", options: ["3/4", "4/6", "2/6", "5/6"], correctOption: 1 },
  { prompt: "Ana comeu 1/8 de uma pizza e Bruno comeu 5/8 da mesma pizza. Que fração da pizza eles comeram juntos?", topic: "Adição de frações", difficulty: "MEDIUM", options: ["5/16", "6/16", "3/4", "7/8"], correctOption: 2 },
  { prompt: "Quanto é 2,4 × 5?", topic: "Multiplicação de decimais", difficulty: "EASY", options: ["10", "12", "12,4", "120"], correctOption: 1 },
  { prompt: "Quatro garrafas têm 1,25 litro de suco cada uma. Quantos litros há nas quatro garrafas?", topic: "Multiplicação de decimais", difficulty: "MEDIUM", options: ["4", "4,25", "5", "5,25"], correctOption: 2 },
  { prompt: "Quanto é 84 ÷ 7?", topic: "Divisão", difficulty: "EASY", options: ["11", "12", "13", "14"], correctOption: 1 },
  { prompt: "Uma escola recebeu 135 livros para distribuir igualmente entre 9 salas. Quantos livros cada sala receberá?", topic: "Divisão", difficulty: "MEDIUM", options: ["14", "15", "16", "18"], correctOption: 1 },
  { prompt: "Quanto é 25% de 200?", topic: "Porcentagem", difficulty: "MEDIUM", options: ["25", "40", "50", "75"], correctOption: 2 },
  { prompt: "Uma mochila de R$ 350,00 está com desconto de 10%. Qual é o valor do desconto?", topic: "Porcentagem", difficulty: "HARD", options: ["R$ 10,00", "R$ 25,00", "R$ 35,00", "R$ 315,00"], correctOption: 2 },
  { prompt: "Um retângulo mede 12 cm de comprimento e 7 cm de largura. Qual é seu perímetro?", topic: "Perímetro", difficulty: "MEDIUM", options: ["19 cm", "38 cm", "42 cm", "84 cm"], correctOption: 1 },
  { prompt: "Um retângulo mede 9 cm de comprimento e 6 cm de largura. Qual é sua área?", topic: "Área", difficulty: "MEDIUM", options: ["15 cm²", "30 cm²", "54 cm²", "60 cm²"], correctOption: 2 },
  { prompt: "Uma atividade durou 2 horas e 35 minutos pela manhã e 1 hora e 50 minutos à tarde. Quanto tempo ela durou ao todo?", topic: "Medidas de tempo", difficulty: "HARD", options: ["3 h 85 min", "4 h 15 min", "4 h 25 min", "4 h 35 min"], correctOption: 2 },
  { prompt: "Uma caminhada tem 3,5 km. Quantos metros isso representa?", topic: "Medidas de comprimento", difficulty: "EASY", options: ["35 m", "350 m", "3.500 m", "35.000 m"], correctOption: 2 },
  { prompt: "Uma jarra contém 1,5 litro de água. Quantos mililitros de água há na jarra?", topic: "Medidas de capacidade", difficulty: "MEDIUM", options: ["150 mL", "500 mL", "1.050 mL", "1.500 mL"], correctOption: 3 },
  { prompt: "Qual fração representa o número decimal 0,75?", topic: "Frações e decimais", difficulty: "HARD", options: ["1/4", "3/4", "7/5", "75/10"], correctOption: 1 },
  { prompt: "As notas de três atividades foram 6, 8 e 10. Qual é a média dessas notas?", topic: "Média aritmética", difficulty: "HARD", options: ["7", "8", "9", "10"], correctOption: 1 },
  { prompt: "Há 5 caixas com 24 lápis em cada uma. Depois de distribuir 37 lápis, quantos restam?", topic: "Problemas com operações", difficulty: "HARD", options: ["73", "83", "87", "120"], correctOption: 1 },
];

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");
  const teacher = await prisma.user.findUnique({ where: { email: "luciano@prof.com" }, select: { id: true, schoolId: true, role: true, status: true, deletedAt: true } });
  if (!teacher || teacher.role !== "TEACHER" || teacher.status !== "ACTIVE" || teacher.deletedAt || !teacher.schoolId) throw new Error("Professor ativo não encontrado.");
  const prompts = questions.map(question => question.prompt);
  if (new Set(prompts).size !== 20) throw new Error("Há enunciados repetidos no lote.");
  const existing = await prisma.globalQuestion.findMany({ where: { authorId: teacher.id, prompt: { in: prompts }, deletedAt: null }, select: { prompt: true } });
  const existingPrompts = new Set(existing.map(item => item.prompt));
  const missing = questions.filter(question => !existingPrompts.has(question.prompt));
  if (missing.length) await prisma.globalQuestion.createMany({ data: missing.map(question => ({ schoolId: teacher.schoolId!, authorId: teacher.id, status: "PUBLISHED", type: "OBJECTIVE", gradeYear: 5, ...question, options: question.options })) });
  const saved = await prisma.globalQuestion.findMany({ where: { authorId: teacher.id, prompt: { in: prompts }, deletedAt: null }, select: { id: true, prompt: true, status: true, type: true, gradeYear: true, correctOption: true, options: true } });
  if (saved.length !== 20 || saved.some(item => item.status !== "PUBLISHED" || item.type !== "OBJECTIVE" || item.gradeYear !== 5 || !Array.isArray(item.options) || item.correctOption === null || item.correctOption < 0 || item.correctOption >= item.options.length)) throw new Error("Verificação do lote falhou.");
  console.log(JSON.stringify({ created: missing.length, totalVerified: saved.length, authorId: teacher.id, schoolId: teacher.schoolId }));
}

main().catch(error => { console.error(error instanceof Error ? error.message : "Falha ao criar questões."); process.exitCode = 1; }).finally(async () => { await prisma.$disconnect(); });
