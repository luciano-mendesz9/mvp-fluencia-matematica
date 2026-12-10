import { operations, wheelNumbers, type Operation } from "./math-roulette";

export const reportPeriods = [7, 30, 90] as const;
export type ReportPeriod = typeof reportPeriods[number];
export type Counts = { correct: number; incorrect: number; timeout: number; totalMs: number };
export type GroupedRounds = Counts & { operation: Operation; leftOperand: number; rightOperand: number };
export const emptyCounts = (): Counts => ({ correct: 0, incorrect: 0, timeout: 0, totalMs: 0 });

function add(total: Counts, row: Counts) {
  total.correct += row.correct;
  total.incorrect += row.incorrect;
  total.timeout += row.timeout;
  total.totalMs += row.totalMs;
}

export function aggregateRoulette(rows: GroupedRounds[]) {
  const operationRows = (Object.keys(operations) as Operation[]).map(operation => ({ operation, ...emptyCounts() }));
  const tables = wheelNumbers.map(number => ({ number, multiplication: emptyCounts(), division: emptyCounts() }));
  const totals = emptyCounts();
  for (const row of rows) {
    add(totals, row);
    const operation = operationRows.find(item => item.operation === row.operation);
    if (operation) add(operation, row);
    if (row.operation === "MULTIPLY") {
      for (const factor of new Set([row.leftOperand, row.rightOperand])) add(tables[factor - 1].multiplication, row);
    }
    if (row.operation === "DIVIDE") add(tables[row.rightOperand - 1].division, row);
  }
  return { totals, matches: (totals.correct + totals.incorrect + totals.timeout) / 10, operations: operationRows, tables };
}

export type RouletteReport = ReturnType<typeof aggregateRoulette> & {
  classes: { id: string; name: string; academicYear: number; shift: string }[];
  students: { id: string; name: string }[];
  classId: string | null;
  studentId: string | null;
  period: ReportPeriod;
};

export const accuracy = (counts: Counts) => counts.correct + counts.incorrect ? counts.correct / (counts.correct + counts.incorrect) : null;
export const averageTime = (counts: Counts) => counts.correct + counts.incorrect ? counts.totalMs / (counts.correct + counts.incorrect) : null;
