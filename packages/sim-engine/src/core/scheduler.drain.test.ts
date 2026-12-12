import { describe, expect, it } from "vitest";
import { VirtualClock } from "./clock.js";
import { EventLog } from "./event-log.js";
import { Scheduler } from "./scheduler.js";

describe("Scheduler.drain", () => {
  it("runs events scheduled from inside other events", async () => {
    const clock = new VirtualClock();
    const log = new EventLog();
    const scheduler = new Scheduler(clock, log);
    const seen: string[] = [];
    scheduler.schedule(0, () => {
      seen.push("root");
      scheduler.scheduleAfter(100, () => {
        seen.push("child");
      }, "child");
    });
    await scheduler.drain();
    expect(seen).toEqual(["root", "child"]);
    expect(clock.now).toBe(100);
  });
});