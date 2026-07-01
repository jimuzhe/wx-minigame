export interface TimerHandle {
  fireAt: number;
  callback: () => void;
  destroyed: boolean;
}

export interface TweenHandle {
  target: any;
  props: Record<string, { from: number; to: number }>;
  startAt: number;
  duration: number;
  ease: (t: number) => number;
  yoyo: boolean;
  hold: number;
  repeat: number;
  repeatCount: number;
  dir: 1 | -1;
  onComplete?: () => void;
  done: boolean;
  paused: boolean;
}

const easeSineOut = (t: number) => Math.sin((t * Math.PI) / 2);
const easeSineInOut = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeCubicOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeQuadOut = (t: number) => 1 - (1 - t) * (1 - t);
const easeBackOut = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const Ease = {
  SineOut: easeSineOut,
  SineInOut: easeSineInOut,
  CubicOut: easeCubicOut,
  QuadOut: easeQuadOut,
  BackOut: easeBackOut,
};

export class Scheduler {
  now = 0;
  private timers: TimerHandle[] = [];
  private tweens: TweenHandle[] = [];

  delayedCall(delayMs: number, callback: () => void): TimerHandle {
    const handle: TimerHandle = { fireAt: this.now + delayMs, callback, destroyed: false };
    this.timers.push(handle);
    return handle;
  }

  addTween(opts: {
    target: any;
    duration: number;
    ease?: (t: number) => number;
    yoyo?: boolean;
    hold?: number;
    repeat?: number;
    onComplete?: () => void;
    props: Record<string, { from?: number; to: number }>;
  }): TweenHandle {
    const props: Record<string, { from: number; to: number }> = {};
    for (const key of Object.keys(opts.props)) {
      const p = opts.props[key];
      const from = p.from !== undefined ? p.from : opts.target[key];
      props[key] = { from, to: p.to };
    }
    const tween: TweenHandle = {
      target: opts.target,
      props,
      startAt: this.now,
      duration: opts.duration,
      ease: opts.ease || Ease.SineInOut,
      yoyo: opts.yoyo || false,
      hold: opts.hold || 0,
      repeat: opts.repeat || 0,
      repeatCount: 0,
      dir: 1,
      onComplete: opts.onComplete,
      done: false,
      paused: false,
    };
    this.tweens.push(tween);
    return tween;
  }

  update(deltaMs: number) {
    this.now += deltaMs;

    // timers
    for (const t of this.timers) {
      if (t.destroyed) continue;
      if (this.now >= t.fireAt) {
        t.destroyed = true;
        try { t.callback(); } catch (e) { /* ignore */ }
      }
    }
    this.timers = this.timers.filter((t) => !t.destroyed);

    // tweens
    for (const tw of this.tweens) {
      if (tw.done || tw.paused) continue;
      const total = tw.duration + tw.hold;
      const elapsed = this.now - tw.startAt;
      if (elapsed >= total) {
        if (tw.repeat === -1 || tw.repeatCount < tw.repeat) {
          tw.repeatCount += 1;
          tw.startAt = this.now;
          if (tw.yoyo) tw.dir = (tw.dir === 1 ? -1 : 1) as 1 | -1;
          continue;
        }
        // finalize
        const finalDir = tw.dir;
        for (const key of Object.keys(tw.props)) {
          const p = tw.props[key];
          tw.target[key] = finalDir === 1 ? p.to : p.from;
        }
        tw.done = true;
        if (tw.onComplete) {
          try { tw.onComplete(); } catch (e) { /* ignore */ }
        }
      } else {
        let t = Math.min(1, Math.max(0, elapsed / tw.duration));
        if (tw.dir === -1) t = 1 - t;
        const eased = tw.ease(t);
        for (const key of Object.keys(tw.props)) {
          const p = tw.props[key];
          tw.target[key] = p.from + (p.to - p.from) * eased;
        }
      }
    }
    this.tweens = this.tweens.filter((tw) => !tw.done);
  }

  clear() {
    this.timers = [];
    this.tweens = [];
  }
}
