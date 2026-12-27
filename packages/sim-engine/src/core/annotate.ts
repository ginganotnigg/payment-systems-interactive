import type { NodeId, SimEvent } from "./event-log.js";

const ACTOR_NODE: Record<string, NodeId> = {
  Client: "client",
  ApiServer: "api",
  Ledger: "ledger",
  Database: "ledger",
  AcmeBank: "bank",
  Bank: "bank",
  Webhook: "webhook",
  RiskEngine: "risk",
  OutboxRelay: "relay",
  Downstream: "downstream",
  Gateway: "api",
  Settlement: "api",
};

export function annotateEvent(event: SimEvent): SimEvent {
  if (event.from && event.to) return event;
  const actor = event.actor ? ACTOR_NODE[event.actor] : undefined;
  switch (event.type) {
    case "http.request":
      return { ...event, from: "client", to: "api", flow: event.flow ?? "request" };
    case "http.response":
      return { ...event, from: "api", to: "client", flow: event.flow ?? "response" };
    case "ledger.debit":
    case "ledger.rejected":
      return { ...event, from: "api", to: "ledger", flow: event.flow ?? "write" };
    case "wallet.naive":
      return { ...event, from: "api", to: "wallet", flow: event.flow ?? "write" };
    case "idempotency.hit":
    case "idempotency.store":
      return { ...event, from: "api", to: "idemStore", flow: event.flow ?? "read", guard: event.guard ?? "idemKey" };
    case "bank.request":
      return { ...event, from: "api", to: "bank", flow: event.flow ?? "request" };
    case "bank.response":
      return { ...event, from: "bank", to: "api", flow: event.flow ?? "response" };
    case "bank.timeout":
      return { ...event, from: "bank", to: "api", flow: "timeout" };
    case "webhook.received":
      return { ...event, from: "bank", to: "webhook", flow: event.flow ?? "request" };
    default:
      return actor ? { ...event, from: actor, to: actor } : event;
  }
}
