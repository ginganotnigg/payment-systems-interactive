export type DataElement = "pan" | "cvv" | "expiry" | "token" | "merchant_id";

export interface PaymentPayload {
  elements: DataElement[];
}

/** Card data touching your servers expands PCI scope. */
export function pciScopeSummary(payload: PaymentPayload): {
  inScope: boolean;
  sensitive: DataElement[];
  notes: string;
} {
  const sensitive = payload.elements.filter((e) => e === "pan" || e === "cvv");
  const inScope = sensitive.length > 0;
  return {
    inScope,
    sensitive,
    notes: inScope
      ? "PAN/CVV on your wire → full SAQ-D territory; tokenize at the edge."
      : "Token + metadata only → narrower PCI scope (still protect tokens as secrets).",
  };
}