import { describe, expect, it } from "vitest";
import { pciScopeSummary } from "./pci.js";

describe("PCI scope", () => {
  it("PAN expands scope", () => {
    expect(pciScopeSummary({ elements: ["pan", "cvv"] }).inScope).toBe(true);
  });

  it("token only is narrower", () => {
    expect(pciScopeSummary({ elements: ["token", "merchant_id"] }).inScope).toBe(false);
  });
});