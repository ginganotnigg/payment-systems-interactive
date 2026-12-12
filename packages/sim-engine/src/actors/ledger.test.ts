import { describe, expect, it } from "vitest";
import { EventLog } from "../core/event-log.js";
import { Ledger } from "./ledger.js";

describe("Ledger", () => {
  it("rejects unbalanced journals", () => {
    const log = new EventLog();
    const ledger = new Ledger(log);
    const result = ledger.postJournal(
      [
        { account: "a", amountMinor: -100, ref: "x" },
        { account: "b", amountMinor: 50, ref: "x" },
      ],
      0,
    );
    expect(result.ok).toBe(false);
    expect(ledger.getJournals()).toHaveLength(0);
  });

  it("balances are derived from history", () => {
    const log = new EventLog();
    const ledger = new Ledger(log);
    ledger.postTransfer("cash", "revenue", 500, "sale", 0);
    expect(ledger.balance("cash")).toBe(-500);
    expect(ledger.balance("revenue")).toBe(500);
  });
});