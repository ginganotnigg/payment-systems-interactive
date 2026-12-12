import { describe, expect, it } from "vitest";
import { VirtualClock } from "./clock.js";
import { EventLog } from "./event-log.js";
import { Scheduler } from "./scheduler.js";

describe("Scheduler", () => {
  it("runs events in time order", async () => {
    const clock = new VirtualClock();
    const log = new EventLog();
    const scheduler = new Scheduler(clock, log);
    const order: number[] = [];
    scheduler.schedule(30, () => {
      order.push(30);
    });
    scheduler.schedule(10, () => {
      order.push(10);
    });
    scheduler.schedule(10, () => {
      order.push(11);
    });
    await scheduler.drain();
    expect(order).toEqual([10, 11, 30]);
    expect(clock.now).toBe(30);
  });
});