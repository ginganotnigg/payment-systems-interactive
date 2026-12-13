import { describe, expect, it } from "vitest";
import {
  runSettlementScenario,
  CH09_BREAK_IT_CONFIG,
  CH09_FIX_IT_CONFIG,
} from "./ch09-settlement.js";

describe("Chapter 9 — Settlement", () => {
  it("break-it: wrong fee breaks merchant net", async () => {
    const r = await runSettlementScenario(CH09_BREAK_IT_CONFIG);
    const net = r.invariants.find((i) => i.name === "merchantNetCorrect");
    expect(net?.ok).toBe(false);
  });

  it("fix-it: correct netting", async () => {
    const r = await runSettlementScenario(CH09_FIX_IT_CONFIG);
    expect(r.invariants.every((i) => i.ok)).toBe(true);
  });
});