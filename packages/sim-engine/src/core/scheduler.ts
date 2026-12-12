import { VirtualClock } from "./clock.js";
import { EventLog } from "./event-log.js";

export type ScheduledHandler = () => void | Promise<void>;

interface ScheduledItem {
  id: number;
  at: number;
  handler: ScheduledHandler;
  label: string;
}

export class Scheduler {
  private queue: ScheduledItem[] = [];
  private nextId = 1;
  private running = false;

  constructor(
    private clock: VirtualClock,
    private log: EventLog,
  ) {}

  schedule(at: number, handler: ScheduledHandler, label = "task"): number {
    const id = this.nextId++;
    const item: ScheduledItem = { id, at, handler, label };
    this.queue.push(item);
    this.queue.sort((a, b) => a.at - b.at || a.id - b.id);
    this.log.append(
      { type: "scheduled", message: `Scheduled: ${label}`, payload: { id, at } },
      this.clock.now,
    );
    return id;
  }

  scheduleAfter(delay: number, handler: ScheduledHandler, label?: string): number {
    return this.schedule(this.clock.now + delay, handler, label);
  }

  async runUntil(endTime: number): Promise<void> {
    this.running = true;
    while (this.running && this.queue.length > 0) {
      const next = this.queue[0];
      if (next.at > endTime) break;
      this.queue.shift();
      this.clock.advanceTo(next.at);
      await next.handler();
    }
    this.running = false;
  }

  async drain(): Promise<void> {
    const last = this.queue.length > 0 ? this.queue[this.queue.length - 1].at : this.clock.now;
    await this.runUntil(last + 1);
  }

  cancelAll(): void {
    this.queue = [];
    this.running = false;
  }

  pendingCount(): number {
    return this.queue.length;
  }
}