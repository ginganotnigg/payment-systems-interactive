import { describe, expect, it } from "vitest";
import { transition, type PaymentState } from "./state-machine.js";

describe("payment state machine", () => {
  it("allows happy path", () => {
    let s: PaymentState = "created";
    for (const action of ["authorize", "capture", "settle"] as const) {
      const r = transition(s, action);
      expect(r.ok).toBe(true);
      if (r.ok) s = r.state;
    }
    expect(s).toBe("settled");
  });

  it("blocks capture from created", () => {
    expect(transition("created", "capture").ok).toBe(false);
  });
});