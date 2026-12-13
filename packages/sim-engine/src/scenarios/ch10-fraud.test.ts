import { describe, expect, it } from "vitest";
import { runFraudScenario, CH10_BREAK_IT_CONFIG, CH10_FIX_IT_CONFIG } from "./ch10-fraud.js";

describe("Chapter 10 — Fraud", () => {
  it("break-it: all burst txns approved", async () => {
    const r = await runFraudScenario(CH10_BREAK_IT_CONFIG);
    expect(r.metrics.approved).toBe(4);
    const caught = r.invariants.find((i) => i.name === "fraudCaught");
    expect(caught?.ok).toBe(false);
  });

  it("fix-it: velocity rule blocks", async () => {
    const r = await runFraudScenario(CH10_FIX_IT_CONFIG);
    expect(r.metrics.blocked).toBeGreaterThan(0);
    expect(r.invariants.every((i) => i.ok)).toBe(true);
  });
});