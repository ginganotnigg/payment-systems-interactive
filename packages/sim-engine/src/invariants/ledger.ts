import type { InvariantChecker } from "../core/simulator.js";
import type { Ledger } from "../actors/ledger.js";

const LEDGER_KEY = "ledger";

export function getLedgerFromContext(state: Map<string, unknown>): Ledger {
  const ledger = state.get(LEDGER_KEY);
  if (!ledger) throw new Error("ledger not in simulator state");
  return ledger as Ledger;
}

export const ledgerBalanced: InvariantChecker = (ctx) => {
  const ledger = getLedgerFromContext(ctx.state);
  const total = ledger.totalInvariant();
  const ok = total === 0;
  return {
    name: "ledgerBalanced",
    ok,
    message: ok ? "Σ ledger lines = 0" : `Σ ledger lines = ${total} (expected 0)`,
    at: ctx.clock.now,
  };
};

export function noDoubleChargeForRef(ref: string): InvariantChecker {
  return (ctx) => {
    const ledger = getLedgerFromContext(ctx.state);
    const debits = ledger.countDebitsForRef(ref);
    const ok = debits <= 1;
    return {
      name: "noDoubleCharge",
      ok,
      message: ok
        ? `At most one debit for ref ${ref}`
        : `${debits} debits for ref ${ref} (duplicate charge)`,
      at: ctx.clock.now,
    };
  };
}