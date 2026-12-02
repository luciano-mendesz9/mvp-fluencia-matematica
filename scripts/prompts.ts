import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

export const rl = createInterface({ input: stdin, output: stdout });

export async function required(label: string) {
  const value = (await rl.question(`${label}: `)).trim();
  if (!value) throw new Error(`${label} é obrigatório.`);
  return value;
}
