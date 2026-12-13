export interface FraudTxn {
  id: string;
  userId: string;
  amountMinor: number;
  at: number;
}

export interface FraudRule {
  id: string;
  description: string;
  evaluate: (txn: FraudTxn, history: readonly FraudTxn[]) => boolean;
}

export function velocityRule(maxCount: number, windowMs: number): FraudRule {
  return {
    id: `velocity-${maxCount}-${windowMs}`,
    description: `≤${maxCount} txns / ${windowMs}ms`,
    evaluate: (txn, history) => {
      const recent = history.filter(
        (h) => h.userId === txn.userId && txn.at - h.at <= windowMs && h.at < txn.at,
      );
      return recent.length < maxCount;
    },
  };
}

export function amountCapRule(maxMinor: number): FraudRule {
  return {
    id: `cap-${maxMinor}`,
    description: `amount ≤ ${maxMinor}`,
    evaluate: (txn) => txn.amountMinor <= maxMinor,
  };
}

export function runRules(
  txn: FraudTxn,
  history: readonly FraudTxn[],
  rules: readonly FraudRule[],
): { allow: boolean; failedRule?: string } {
  for (const rule of rules) {
    if (!rule.evaluate(txn, history)) {
      return { allow: false, failedRule: rule.id };
    }
  }
  return { allow: true };
}