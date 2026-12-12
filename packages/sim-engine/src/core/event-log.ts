export type SimEventType =
  | "scheduled"
  | "http.request"
  | "http.response"
  | "http.retry"
  | "ledger.debit"
  | "ledger.rejected"
  | "wallet.naive"
  | "bank.request"
  | "bank.response"
  | "bank.timeout"
  | "webhook.received"
  | "payment.state"
  | "idempotency.hit"
  | "idempotency.store"
  | "invariant.check"
  | "scenario.start"
  | "scenario.end";

export interface SimEvent {
  time: number;
  type: SimEventType;
  actor?: string;
  message: string;
  payload?: Record<string, unknown>;
}

export class EventLog {
  private events: SimEvent[] = [];

  append(event: Omit<SimEvent, "time"> & { time?: number }, clockNow: number): void {
    this.events.push({ time: event.time ?? clockNow, ...event });
  }

  getAll(): readonly SimEvent[] {
    return this.events;
  }

  clear(): void {
    this.events = [];
  }
}