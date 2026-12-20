import { describe, expect, it } from "vitest";
import { runScenario } from "./registry.js";

describe("scenario registry", () => {
  it("same seed yields the same frame sequence", async () => {
    const a = await runScenario("ch04-idempotency", [], { concurrentDuplicates: true }, 424242);
    const b = await runScenario("ch04-idempotency", [], { concurrentDuplicates: true }, 424242);
    expect(a.frames.map((f) => f.event.message)).toEqual(b.frames.map((f) => f.event.message));
  });

  it("keeps noDoubleCharge red after the first extra debit", async () => {
    const trace = await runScenario("ch04-idempotency", [], undefined, 424242);
    const seq = trace.firstViolation?.seq ?? 0;
    const later = trace.frames.filter((f) => f.seq >= seq);
    expect(later.length).toBeGreaterThan(0);
    expect(later.every((f) => f.invariants.noDoubleCharge?.ok === false)).toBe(true);
  });

  it("ch04 break records the first double-charge frame", async () => {
    const trace = await runScenario("ch04-idempotency", [], undefined, 424242);
    expect(trace.final.find((i) => i.name === "noDoubleCharge")?.ok).toBe(false);
    expect(trace.firstViolation?.invariant).toBe("noDoubleCharge");
    expect(trace.firstViolation?.seq).toBeGreaterThan(0);
  });

  it("ch04 key without lock still double-charges under concurrency", async () => {
    const trace = await runScenario("ch04-idempotency", ["idemKey"], { concurrentDuplicates: true }, 7);
    expect(trace.metrics.chargeCount).toBeGreaterThan(1);
    expect(trace.final.find((i) => i.name === "noDoubleCharge")?.ok).toBe(false);
  });

  it("ch04 key plus lock holds", async () => {
    const trace = await runScenario("ch04-idempotency", ["idemKey", "idemLock"], undefined, 424242);
    expect(trace.metrics.chargeCount).toBe(1);
    expect(trace.final.every((i) => i.ok)).toBe(true);
  });

  it("ch00 crash marks moneyConserved on the naive debit", async () => {
    const trace = await runScenario("ch00-naive-transfer", [], undefined, 1000);
    expect(trace.final.find((i) => i.name === "moneyConserved")?.ok).toBe(false);
    expect(trace.firstViolation?.invariant).toBe("moneyConserved");
  });

  it("ch07 polling alone does not stop duplicate webhooks", async () => {
    const trace = await runScenario("ch07-bank-timeout", ["statusPoll"], undefined, 7777);
    expect(trace.final.find((i) => i.name === "noDoubleCharge")?.ok).toBe(false);
  });

  it("copies ledger balances onto frames", async () => {
    const trace = await runScenario("ch04-idempotency", ["idemKey", "idemLock"], undefined, 424242);
    const last = trace.frames[trace.frames.length - 1];
    expect(last?.balances["client-wallet"]).toBeTypeOf("number");
    expect(Object.keys(last?.balances ?? {}).length).toBeGreaterThan(0);
  });

  it("ch12 frames keep customer balances", async () => {
    const trace = await runScenario("ch12-chaos", [], undefined, 1212);
    expect(trace.frames[0]?.balances.client).toBe(30_000);
  });
});
