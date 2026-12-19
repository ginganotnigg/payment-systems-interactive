export type NodeId =
  | "client"
  | "network"
  | "api"
  | "idemStore"
  | "lock"
  | "ledger"
  | "wallet"
  | "bank"
  | "webhook"
  | "poller"
  | "outbox"
  | "relay"
  | "broker"
  | "downstream"
  | "risk"
  | "tokenizer"
  | "recon"
  | "worker-a"
  | "worker-b";

export type GuardId = string;
export type InvariantId = string;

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
  seq?: number;
  from?: NodeId;
  to?: NodeId;
  flow?: "request" | "response" | "write" | "read" | "replay" | "drop" | "crash" | "timeout";
  guard?: GuardId;
  correlationId?: string;
}

export type EventListener = (event: SimEvent) => void;

export class EventLog {
  private events: SimEvent[] = [];
  private listeners: EventListener[] = [];
  private nextSeq = 1;

  subscribe(listener: EventListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  append(event: Omit<SimEvent, "time"> & { time?: number }, clockNow: number): void {
    const stored: SimEvent = { ...event, time: event.time ?? clockNow, seq: this.nextSeq++ };
    this.events.push(stored);
    for (const listener of this.listeners) listener(stored);
  }

  getAll(): readonly SimEvent[] {
    return this.events;
  }

  clear(): void {
    this.events = [];
    this.nextSeq = 1;
  }
}