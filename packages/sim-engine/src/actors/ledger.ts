import type { EventLog } from "../core/event-log.js";

export interface LedgerLine {
  account: string;
  amountMinor: number;
  ref: string;
}

export interface LedgerJournal {
  id: string;
  lines: LedgerLine[];
  createdAt: number;
}

/** Append-only ledger: balances are derived from journals. */
export class Ledger {
  private journals: LedgerJournal[] = [];

  constructor(private log: EventLog) {}

  /** Transfer `amount` minor units from `from` to `to` (simple double-entry). */
  postTransfer(from: string, to: string, amountMinor: number, ref: string, at: number): void {
    if (amountMinor <= 0) throw new Error("amount must be positive");
    const id = `j-${this.journals.length + 1}`;
    const lines: LedgerLine[] = [
      { account: from, amountMinor: -amountMinor, ref },
      { account: to, amountMinor, ref },
    ];
    const sum = lines.reduce((s, l) => s + l.amountMinor, 0);
    if (sum !== 0) throw new Error("journal not balanced");

    this.journals.push({ id, lines, createdAt: at });
    this.log.append(
      {
        type: "ledger.debit",
        actor: "Ledger",
        message: `Transfer ${amountMinor} ${from} → ${to} (${ref})`,
        payload: { id, from, to, amountMinor, ref },
      },
      at,
    );
  }

  getJournals(): readonly LedgerJournal[] {
    return this.journals;
  }

  balance(account: string): number {
    return this.journals
      .flatMap((j) => j.lines)
      .filter((l) => l.account === account)
      .reduce((s, l) => s + l.amountMinor, 0);
  }

  /** Sum of all line amounts across the ledger (must stay 0). */
  totalInvariant(): number {
    return this.journals.flatMap((j) => j.lines).reduce((s, l) => s + l.amountMinor, 0);
  }

  countDebitsForRef(ref: string): number {
    return this.journals.filter((j) => j.lines.some((l) => l.ref === ref && l.amountMinor < 0))
      .length;
  }
}