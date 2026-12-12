export class VirtualClock {
  private _now = 0;

  get now(): number {
    return this._now;
  }

  advanceTo(timestamp: number): void {
    if (timestamp < this._now) {
      throw new Error(`Clock cannot move backward: ${timestamp} < ${this._now}`);
    }
    this._now = timestamp;
  }

  reset(start = 0): void {
    this._now = start;
  }
}