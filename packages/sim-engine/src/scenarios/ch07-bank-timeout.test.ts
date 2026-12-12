import { describe, expect, it } from "vitest";
import {
  runBankTimeoutScenario,
  CH07_BREAK_IT_CONFIG,
  CH07_FIX_IT_CONFIG,
} from "./ch07-bank-timeout.js";

describe("Chapter 7 — Bank timeout", () => {
  it("break-it: duplicate webhooks can double-capture", async () => {
    const r = await runBankTimeoutScenario(CH07_BREAK_IT_CONFIG);
    expect(r.metrics.ledgerDebitsForPayment).toBeGreaterThan(1);
    const noDouble = r.invariants.find((i) => i.name === "noDoubleCharge");
    expect(noDouble?.ok).toBe(false);
  });

  it("fix-it: polling + webhook dedup → single capture", async () => {
    const r = await runBankTimeoutScenario(CH07_FIX_IT_CONFIG);
    expect(r.metrics.finalStatus).toBe("succeeded");
    expect(r.metrics.ledgerDebitsForPayment).toBe(1);
    expect(r.metrics.webhooksProcessed).toBe(1);
    expect(r.invariants.every((i) => i.ok)).toBe(true);
  });
});