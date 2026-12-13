export type MismatchKind = "missing_in_bank" | "missing_in_ledger" | "amount_diff" | "duplicate";

export interface StatementLine {
  id: string;
  ref: string;
  amountMinor: number;
  source: "ledger" | "bank";
}

export interface ReconciliationMismatch {
  id: string;
  kind: MismatchKind;
  ledgerRef?: string;
  bankRef?: string;
  detail: string;
}

export const CH08_PUZZLE_LINES: StatementLine[] = [
  { id: "l1", ref: "pay-a", amountMinor: 2500, source: "ledger" },
  { id: "l2", ref: "pay-b", amountMinor: 1800, source: "ledger" },
  { id: "l3", ref: "pay-c", amountMinor: 999, source: "ledger" },
  { id: "b1", ref: "pay-a", amountMinor: 2500, source: "bank" },
  { id: "b2", ref: "pay-b", amountMinor: 1900, source: "bank" },
  { id: "b4", ref: "pay-d", amountMinor: 400, source: "bank" },
  { id: "b5", ref: "pay-e", amountMinor: 400, source: "bank" },
];

export const CH08_ANSWER_KEY: ReconciliationMismatch[] = [
  {
    id: "m1",
    kind: "amount_diff",
    ledgerRef: "pay-c",
    bankRef: "pay-b",
    detail: "pay-b amounts differ (ledger pay-b 1800 vs bank 1900)",
  },
  {
    id: "m2",
    kind: "missing_in_bank",
    ledgerRef: "pay-c",
    detail: "Ledger pay-c 999 has no bank row",
  },
  {
    id: "m3",
    kind: "missing_in_ledger",
    bankRef: "pay-d",
    detail: "Bank pay-d 400 not in ledger",
  },
  {
    id: "m4",
    kind: "duplicate",
    bankRef: "pay-e",
    detail: "Duplicate bank lines for pay-e (pair with pay-d pattern)",
  },
];

export function buildDefaultMismatches(): ReconciliationMismatch[] {
  return [
    {
      id: "m1",
      kind: "amount_diff",
      ledgerRef: "pay-b",
      bankRef: "pay-b",
      detail: "pay-b: ledger 1800 vs bank 1900",
    },
    {
      id: "m2",
      kind: "missing_in_bank",
      ledgerRef: "pay-c",
      detail: "pay-c only on ledger",
    },
    {
      id: "m3",
      kind: "missing_in_ledger",
      bankRef: "pay-d",
      detail: "pay-d only on bank",
    },
    {
      id: "m4",
      kind: "duplicate",
      bankRef: "pay-e",
      detail: "pay-e duplicates pay-d amount on bank side",
    },
  ];
}

export function scoreReconciliation(
  selectedKinds: Record<string, MismatchKind>,
  answerKey: ReconciliationMismatch[] = buildDefaultMismatches(),
): { correct: number; total: number; details: string[] } {
  const details: string[] = [];
  let correct = 0;
  for (const item of answerKey) {
    const pick = selectedKinds[item.id];
    if (pick === item.kind) {
      correct += 1;
      details.push(`${item.id}: correct (${item.kind})`);
    } else {
      details.push(`${item.id}: expected ${item.kind}, got ${pick ?? "—"}`);
    }
  }
  return { correct, total: answerKey.length, details };
}