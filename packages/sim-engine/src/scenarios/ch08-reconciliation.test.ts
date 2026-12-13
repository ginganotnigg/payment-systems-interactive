import { describe, expect, it } from "vitest";
import { buildDefaultMismatches, scoreReconciliation } from "./ch08-reconciliation.js";

describe("Chapter 8 — Reconciliation", () => {
  it("scores perfect picks", () => {
    const key = buildDefaultMismatches();
    const picks = Object.fromEntries(key.map((k) => [k.id, k.kind]));
    const score = scoreReconciliation(picks);
    expect(score.correct).toBe(score.total);
  });
});