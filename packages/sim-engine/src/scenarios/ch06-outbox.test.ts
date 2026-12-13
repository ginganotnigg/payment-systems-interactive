import { describe, expect, it } from "vitest";
import { runOutboxScenario, CH06_BREAK_IT_CONFIG, CH06_FIX_IT_CONFIG } from "./ch06-outbox.js";

describe("Chapter 6 — Outbox", () => {
  it("break-it: crash loses publish", async () => {
    const r = await runOutboxScenario(CH06_BREAK_IT_CONFIG);
    expect(r.metrics.downstreamProcessed).toBe(false);
    const pub = r.invariants.find((i) => i.name === "eventuallyPublished");
    expect(pub?.ok).toBe(false);
  });

  it("fix-it: outbox relay delivers after crash", async () => {
    const r = await runOutboxScenario(CH06_FIX_IT_CONFIG);
    expect(r.metrics.outboxRelayed).toBe(true);
    expect(r.metrics.downstreamProcessed).toBe(true);
    expect(r.invariants.every((i) => i.ok)).toBe(true);
  });
});