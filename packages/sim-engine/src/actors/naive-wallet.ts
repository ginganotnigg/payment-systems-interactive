import type { EventLog } from "../core/event-log.js";

/** Anti-pattern: mutable balance columns, non-atomic multi-step transfers. */
export class NaiveWallet {
  private balances = new Map<string, number>();

  constructor(private log: EventLog) {}

  setBalance(account: string, amountMinor: number): void {
    this.balances.set(account, amountMinor);
  }

  getBalance(account: string): number {
    return this.balances.get(account) ?? 0;
  }

  totalHeld(): number {
    let sum = 0;
    for (const v of this.balances.values()) sum += v;
    return sum;
  }

  snapshotBalances(): Record<string, number> {
    return Object.fromEntries(this.balances);
  }

  /** Step 1 only — models UPDATE accounts SET balance = balance - amount */
  debitOnly(account: string, amountMinor: number, ref: string, at: number): void {
    const current = this.getBalance(account);
    this.balances.set(account, current - amountMinor);
    this.log.append(
      {
        type: "wallet.naive",
        actor: "Database",
        message: `Naive debit ${amountMinor} from ${account} (${ref})`,
        payload: { account, amountMinor, ref, step: "debit" },
      },
      at,
    );
  }

  creditOnly(account: string, amountMinor: number, ref: string, at: number): void {
    const current = this.getBalance(account);
    this.balances.set(account, current + amountMinor);
    this.log.append(
      {
        type: "wallet.naive",
        actor: "Database",
        message: `Naive credit ${amountMinor} to ${account} (${ref})`,
        payload: { account, amountMinor, ref, step: "credit" },
      },
      at,
    );
  }

  transferTwoStep(
    from: string,
    to: string,
    amountMinor: number,
    ref: string,
    at: number,
    completeCredit: boolean,
  ): void {
    this.debitOnly(from, amountMinor, ref, at);
    if (completeCredit) {
      this.creditOnly(to, amountMinor, ref, at + 1);
    } else {
      this.log.append(
        {
          type: "wallet.naive",
          actor: "ApiServer",
          message: `Crash before crediting ${to} — money left ${from} but not received`,
          payload: { ref },
        },
        at + 1,
      );
    }
  }
}