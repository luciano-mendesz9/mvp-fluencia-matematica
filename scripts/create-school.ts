import { db } from "./db";
import { required, rl } from "./prompts";

async function main() {
try {
  const name = await required("Nome da escola");
  const address = await required("Endereço");
  const inepCode = await required("Código INEP");
  if (!/^\d{8}$/.test(inepCode)) throw new Error("O código INEP deve ter 8 dígitos.");
  const school = await db.school.create({ data: { name, address, inepCode } });
  console.log(`Escola criada. ID: ${school.id}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Erro ao criar escola.");
  process.exitCode = 1;
} finally { rl.close(); await db.$disconnect(); }

}
void main();
