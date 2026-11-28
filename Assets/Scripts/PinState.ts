export const MAX_PINS = 3;
export const DEFAULT_SECONDS = 300;
export const RING_RADIUS = 4.6;
export const CENTER_RADIUS = 2.3;
export const TARGET_RADIUS = 6.1;
const DRAG_STEP_CM = 4;

export class PinState {
  remaining: number;
  span: number;
  running = false;
  doneAt: number | null = null;
  private deadline = 0;

  constructor(seconds = DEFAULT_SECONDS) {
    this.remaining = seconds;
    this.span = seconds;
  }

  get phase(): "ready" | "paused" | "running" | "amber" | "done" {
    if (this.doneAt !== null) return "done";
    if (!this.running) return this.deadline === 0 ? "ready" : "paused";
    return this.remaining <= 30 ? "amber" : "running";
  }

  toggle(now: number): void {
    this.tick(now);
    if (this.doneAt !== null) return;
    if (!this.running) this.deadline = now + this.remaining;
    this.running = !this.running;
  }

  tick(now: number): boolean {
    if (!this.running) return false;
    this.remaining = Math.max(0, this.deadline - now);
    if (this.remaining > 0) return false;
    this.finish(now);
    return true;
  }

  adjust(now: number, steps: number): boolean {
    if (this.tick(now)) return true;
    if (this.doneAt !== null) return false;
    this.remaining = Math.max(0, this.remaining + 30 * steps);
    this.span = Math.max(this.span, this.remaining);
    if (this.remaining === 0) {
      this.finish(now);
      return true;
    }
    if (this.running) this.deadline = now + this.remaining;
    return false;
  }

  private finish(now: number): void {
    this.running = false;
    this.doneAt = now;
  }
}

export class PinGesture {
  private steps = 0;
  private dragged = false;

  constructor(readonly center: boolean, readonly startedAt: number) {}

  move(displacement: number): number {
    if (this.center) return 0;
    // Hysteresis on the return stroke prevents repeated ticks near a step boundary.
    const change = displacement / DRAG_STEP_CM - this.steps;
    const delta = Math.abs(change) < 1 ? 0 : Math.trunc(change);
    this.steps += delta;
    this.dragged = this.dragged || delta !== 0;
    return delta;
  }

  held(now: number): boolean {
    return !this.dragged && now - this.startedAt >= 1;
  }

  release(now: number, done: boolean): "remove" | "toggle" | "none" {
    if (this.held(now) || (done && !this.dragged)) return "remove";
    return this.center ? "toggle" : "none";
  }
}

export function soonest<T extends { timer: PinState }>(pins: readonly T[]): T | undefined {
  return pins.reduce<T | undefined>((next, pin) =>
    pin.timer.running && (!next || pin.timer.remaining < next.timer.remaining) ? pin : next,
    undefined);
}

export function inView(x: number, y: number, depth: number): boolean {
  return depth > 0 && x >= 0 && x <= 1 && y >= 0 && y <= 1;
}

export function fallbackDepth(near: number): number {
  return Math.max(0, 60 - near);
}

export function timerText(seconds: number): string {
  const total = Math.ceil(seconds);
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}
