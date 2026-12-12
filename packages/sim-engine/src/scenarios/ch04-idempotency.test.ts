import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import {
  runIdempotencyScenario,
  CH04_BREAK_IT_CONFIG,
  CH04_FIX_IT_CONFIG,
} from "./ch04-idempotency.js";

describe("Chapter 4 — Idempotency", () => {
  it("break-it: double charge without idempotency", async () => {
    const result = await runIdempotencyScenario(CH04_BREAK_IT_CONFIG);
    const noDouble = result.invariants.find((i) => i.name === "noDoubleCharge");
    expect(noDouble?.ok).toBe(false);
    expect(result.metrics.chargeCount).toBeGreaterThan(1);
    expect(result.seed).toBe(CH04_BREAK_IT_CONFIG.seed);
  });

  it("fix-it: same seed passes with idempotency", async () => {
    const broken = await runIdempotencyScenario(CH04_BREAK_IT_CONFIG);
    const fixed = await runIdempotencyScenario(CH04_FIX_IT_CONFIG);
    expect(fixed.config.seed).toBe(broken.config.seed);
    expect(fixed.metrics.chargeCount).toBe(1);
    expect(fixed.metrics.idempotencyHits).toBeGreaterThan(0);
    expect(fixed.invariants.every((i) => i.ok)).toBe(true);
  });

  it("deterministic event count for fixed config", async () => {
    const a = await runIdempotencyScenario(CH04_FIX_IT_CONFIG);
    const b = await runIdempotencyScenario(CH04_FIX_IT_CONFIG);
    expect(a.events.length).toBe(b.events.length);
    expect(a.metrics.clientAccountBalance).toBe(b.metrics.clientAccountBalance);
  });

  it("property: idempotency on → at most one charge", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 2, max: 8 }),
        fc.integer({ min: 1, max: 99_99 }),
        async (attempts, amount) => {
          const result = await runIdempotencyScenario({
            seed: 1,
            idempotencyEnabled: true,
            amountMinor: amount,
            clientAttempts: attempts,
            retryDelayMs: 10,
            concurrentDuplicates: true,
          });
          expect(result.metrics.chargeCount).toBe(1);
          const ledgerOk = result.invariants.find((i) => i.name === "ledgerBalanced");
          expect(ledgerOk?.ok).toBe(true);
        },
      ),
      { numRuns: 25 },
    );
  });
});