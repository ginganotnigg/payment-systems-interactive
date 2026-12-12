import type { InvariantChecker } from "../core/simulator.js";

export function moneyConserved(
  getTotal: (state: Map<string, unknown>) => number,
  initialTotal: number,
  name = "moneyConserved",
): InvariantChecker {
  return (ctx) => {
    const total = getTotal(ctx.state);
    const ok = total === initialTotal;
    return {
      name,
      ok,
      message: ok
        ? `Σ balances = ${total} (unchanged)`
        : `Σ balances = ${total}, expected ${initialTotal}`,
      at: ctx.clock.now,
    };
  };
}