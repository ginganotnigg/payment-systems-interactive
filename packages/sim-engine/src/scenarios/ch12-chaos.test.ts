import { describe, expect, it } from "vitest";
import { runChaosScenario, CH12_BREAK_IT_CONFIG, CH12_FIX_IT_CONFIG } from "./ch12-chaos.js";

describe("Chapter 12 — Chaos", () => {
  it("break-it: multi fault charges", async () => {
    const r = await runChaosScenario(CH12_BREAK_IT_CONFIG);
    expect(r.metrics.charges).toBeGreaterThan(1);
    const noDouble = r.invariants.find((i) => i.name === "noDoubleCharge");
    expect(noDouble?.ok).toBe(false);
  });

  it("fix-it: defenses hold", async () => {
    const r = await runChaosScenario(CH12_FIX_IT_CONFIG);
    expect(r.metrics.charges).toBe(1);
    expect(r.invariants.every((i) => i.ok)).toBe(true);
  });
});