import type { EventLog } from "../core/event-log.js";
import type { Rng } from "../core/rng.js";

export type BankOutcome = "approved" | "declined" | "timeout";

export interface BankCallResult {
  outcome: BankOutcome;
  bankRef: string;
  settledAt: number;
}

export class BankPSP {
  constructor(
    private log: EventLog,
    private rng: Rng,
  ) {}

  callAuthorize(
    amountMinor: number,
    paymentRef: string,
    at: number,
    latencyMs: number,
    timeoutProbability: number,
  ): BankCallResult {
    this.log.append(
      {
        type: "bank.request",
        actor: "AcmeBank",
        message: `Authorize ${amountMinor} for ${paymentRef}`,
        payload: { amountMinor, paymentRef, latencyMs },
      },
      at,
    );

    const rolled = this.rng();
    const bankRef = `bank-${paymentRef}`;
    const settledAt = at + latencyMs;

    if (rolled < timeoutProbability) {
      this.log.append(
        {
          type: "bank.timeout",
          actor: "AcmeBank",
          message: `No response within deadline for ${paymentRef}`,
          payload: { paymentRef, rolled },
        },
        settledAt,
      );
      return { outcome: "timeout", bankRef, settledAt };
    }

    const outcome: BankOutcome = rolled < timeoutProbability + 0.05 ? "declined" : "approved";
    this.log.append(
      {
        type: "bank.response",
        actor: "AcmeBank",
        message: `${outcome} ${paymentRef}`,
        payload: { outcome, bankRef },
      },
      settledAt,
    );
    return { outcome, bankRef, settledAt };
  }
}