export type PaymentState =
  | "created"
  | "authorized"
  | "captured"
  | "settled"
  | "refunded"
  | "failed";

export type PaymentAction = "authorize" | "capture" | "settle" | "refund" | "void";

const TRANSITIONS: Record<PaymentState, Partial<Record<PaymentAction, PaymentState>>> = {
  created: { authorize: "authorized", void: "failed" },
  authorized: { capture: "captured", void: "failed" },
  captured: { settle: "settled", refund: "refunded" },
  settled: { refund: "refunded" },
  refunded: {},
  failed: {},
};

export function transition(
  state: PaymentState,
  action: PaymentAction,
): { ok: true; state: PaymentState } | { ok: false; error: string } {
  const next = TRANSITIONS[state][action];
  if (!next) {
    return { ok: false, error: `invalid transition: ${state} + ${action}` };
  }
  return { ok: true, state: next };
}

export const PAYMENT_FLOW: PaymentState[] = [
  "created",
  "authorized",
  "captured",
  "settled",
  "refunded",
];