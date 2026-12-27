import { describe, expect, it } from "vitest";
import { getScenario } from "@payment/sim-engine";
import { LESSONS } from "./catalog.js";
import { STATIC_TOPOLOGY } from "./topologies.js";

describe("lesson content", () => {
  it("every chapter has bilingual steps and at least three questions", () => {
    expect(LESSONS.length).toBe(13);
    for (const lesson of LESSONS) {
      const questions = lesson.steps.filter((s) => s.question);
      expect(questions.length).toBeGreaterThanOrEqual(3);
      expect(lesson.learns.length).toBeGreaterThanOrEqual(3);
      for (const item of lesson.learns) {
        expect(item.text.vi.length).toBeGreaterThan(12);
        expect(item.text.en.length).toBeGreaterThan(12);
      }
      for (const step of lesson.steps) {
        expect(step.title.en.length).toBeGreaterThan(0);
        expect(step.title.vi.length).toBeGreaterThan(0);
        expect(step.body.en.length).toBeGreaterThan(0);
        expect(step.body.vi.length).toBeGreaterThan(0);
        if (step.sim) {
          const scenario = getScenario(step.sim.scenario);
          for (const guard of [...step.sim.guards, ...(step.sim.compareGuards ?? [])]) {
            expect(scenario.guards.some((g) => g.id === guard)).toBe(true);
          }
        }
        const q = step.question;
        if (!q) continue;
        expect(q.prompt.en.length).toBeGreaterThan(0);
        expect(q.prompt.vi.length).toBeGreaterThan(0);
        if (q.kind === "pickGuards") {
          expect(q.answer?.length).toBeGreaterThan(0);
          expect(q.choices?.length).toBeGreaterThan(1);
        } else if (q.kind === "order") {
          expect(q.items?.length).toBeGreaterThan(1);
        } else {
          const correct = (q.options ?? []).filter((o) => o.correct);
          expect(correct).toHaveLength(1);
        }
      }
    }
  });

  it("lists learning goals in the order the steps first teach them", () => {
    for (const lesson of LESSONS) {
      const first = lesson.learns.map((item) => {
        const at = lesson.steps.findIndex((step) => step.learns?.includes(item.id));
        return at < 0 ? lesson.steps.length : at;
      });
      const ordered = [...first].sort((a, b) => a - b);
      expect(first).toEqual(ordered);
    }
  });

  it("introduces the ledger in chapter 1, not chapter 0", () => {
    const ch00 = getScenario("ch00-naive-transfer");
    expect(ch00.topology.nodes.some((n) => n.id === "ledger" || n.label.vi === "Sổ cái")).toBe(false);
    expect(ch00.topology.nodes.some((n) => n.id === "wallet")).toBe(true);
    expect(STATIC_TOPOLOGY["02-ledger"].nodes.some((n) => n.id === "ledger")).toBe(true);
    expect(STATIC_TOPOLOGY["02-ledger"].nodes.some((n) => n.id === "client")).toBe(true);
    const ch02 = LESSONS.find((lesson) => lesson.slug === "02-ledger");
    expect(ch02?.steps[0]?.hideNodes).toContain("ledger");
    expect(ch02?.steps[1]?.introduce).toContain("ledger");
    expect(LESSONS[1]?.slug).toBe("02-ledger");
    expect(LESSONS[2]?.slug).toBe("01-money");
  });
});
