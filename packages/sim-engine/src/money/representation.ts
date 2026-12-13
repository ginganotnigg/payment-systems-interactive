/** Split minor units across N payees; remainder distributed one cent at a time to first buckets. */
export function splitMinorUnits(totalMinor: number, parts: number): number[] {
  if (parts <= 0) throw new Error("parts must be positive");
  const base = Math.floor(totalMinor / parts);
  const remainder = totalMinor - base * parts;
  return Array.from({ length: parts }, (_, i) => base + (i < remainder ? 1 : 0));
}

export function accumulateFloat(addend: number, iterations: number): number {
  let sum = 0;
  for (let i = 0; i < iterations; i++) sum += addend;
  return sum;
}

export function accumulateMinor(addendMinor: number, iterations: number): number {
  return addendMinor * iterations;
}

export interface MoneyLabResult {
  mode: "float" | "minor";
  iterations: number;
  /** Expected total in minor units. */
  expected: number;
  /** Rounded total in minor units (UI display). */
  actual: number;
  /** Raw float dollars total when mode=float. */
  actualRawDollars?: number;
  driftMinor: number;
  split: number[];
  splitSum: number;
}

export function runMoneyLab(options: {
  useFloat: boolean;
  iterations?: number;
  splitTotalMinor?: number;
  splitParts?: number;
}): MoneyLabResult {
  const iterations = options.iterations ?? 1_000_000;
  const splitTotalMinor = options.splitTotalMinor ?? 100;
  const splitParts = options.splitParts ?? 3;
  const addend = 0.1;
  const expectedMinor = Math.round(addend * 100) * iterations;

  if (options.useFloat) {
    const actualDollars = accumulateFloat(addend, iterations);
    const actualMinor = Math.round(actualDollars * 100);
    const splitFloat = splitMinorUnits(splitTotalMinor, splitParts).map((m) => m / 100);
    return {
      mode: "float",
      iterations,
      expected: expectedMinor,
      actual: actualMinor,
      actualRawDollars: actualDollars,
      driftMinor: actualMinor - expectedMinor,
      split: splitFloat,
      splitSum: splitFloat.reduce((s, x) => s + x, 0),
    };
  }

  const addendMinor = 10;
  const actualMinor = accumulateMinor(addendMinor, iterations);
  const split = splitMinorUnits(splitTotalMinor, splitParts);
  return {
    mode: "minor",
    iterations,
    expected: expectedMinor,
    actual: actualMinor,
    driftMinor: actualMinor - expectedMinor,
    split,
    splitSum: split.reduce((s, x) => s + x, 0),
  };
}