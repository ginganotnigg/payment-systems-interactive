import type { EventLog } from "../core/event-log.js";

export interface StoredResponse {
  status: "completed" | "failed";
  chargeRef: string;
  storedAt: number;
}

/**
 * In-memory idempotency store (API layer).
 * Production systems use TTL + unique constraint on (merchant_id, idempotency_key).
 */
export class IdempotencyStore {
  private store = new Map<string, StoredResponse>();

  constructor(private log: EventLog) {}

  get(key: string): StoredResponse | undefined {
    return this.store.get(key);
  }

  set(key: string, value: StoredResponse, at: number): void {
    if (this.store.has(key)) return;
    this.store.set(key, value);
    this.log.append(
      {
        type: "idempotency.store",
        actor: "ApiServer",
        message: `Stored idempotency response for key ${key}`,
        payload: { key, ...value },
      },
      at,
    );
  }

  recordHit(key: string, at: number): void {
    this.log.append(
      {
        type: "idempotency.hit",
        actor: "ApiServer",
        message: `Idempotency cache hit for key ${key}`,
        payload: { key },
      },
      at,
    );
  }
}