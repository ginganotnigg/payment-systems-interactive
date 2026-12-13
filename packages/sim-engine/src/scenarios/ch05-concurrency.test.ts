import { describe, expect, it } from "vitest";
import {
  runConcurrencyScenario,
  CH05_BREAK_IT_CONFIG,
  CH05_FIX_IT_CONFIG,
} from "./ch05-concurrency.js";

describe("Chapter 5 — Concurrency", () => {
  it("break-it: stale read allows double withdraw", async () => {
    const r = await runConcurrencyScenario(CH05_BREAK_IT_CONFIG);
    expect(r.metrics.successfulWithdrawals).toBe(2);
    const neg = r.invariants.find((i) => i.name === "noNegativeBalance");
    expect(neg?.ok).toBe(false);
  });

  it("fix-it: for update allows only one", async () => {
    const r = await runConcurrencyScenario(CH05_FIX_IT_CONFIG);
    expect(r.metrics.successfulWithdrawals).toBe(1);
    expect(r.invariants.every((i) => i.ok)).toBe(true);
  });
});