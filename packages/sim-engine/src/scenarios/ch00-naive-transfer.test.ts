import { describe, expect, it } from "vitest";
import {
  runNaiveTransferScenario,
  CH00_BREAK_IT_CONFIG,
  CH00_FIX_IT_CONFIG,
} from "./ch00-naive-transfer.js";

describe("Chapter 0 — Naive transfer", () => {
  it("break-it: money leaves the system on crash", async () => {
    const r = await runNaiveTransferScenario(CH00_BREAK_IT_CONFIG);
    const conserved = r.invariants.find((i) => i.name === "moneyConserved");
    expect(conserved?.ok).toBe(false);
  });

  it("fix-it: ledger keeps money conserved", async () => {
    const r = await runNaiveTransferScenario(CH00_FIX_IT_CONFIG);
    expect(r.invariants.every((i) => i.ok)).toBe(true);
    expect(r.metrics.completedTransfers).toBe(1);
  });
});