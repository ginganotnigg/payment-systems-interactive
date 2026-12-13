import { describe, expect, it } from "vitest";
import { runMoneyLab, splitMinorUnits } from "./representation.js";

describe("money representation", () => {
  it("split 100 minor units across 3 keeps total", () => {
    const parts = splitMinorUnits(100, 3);
    expect(parts).toEqual([34, 33, 33]);
    expect(parts.reduce((s, x) => s + x, 0)).toBe(100);
  });

  it("float binary noise on repeated 0.1", () => {
    const r = runMoneyLab({ useFloat: true, iterations: 1_000_000 });
    expect(r.actualRawDollars).not.toBe(100_000);
  });

  it("minor units exact", () => {
    const r = runMoneyLab({ useFloat: false, iterations: 1_000_000 });
    expect(r.driftMinor).toBe(0);
    expect(r.splitSum).toBe(100);
  });
});