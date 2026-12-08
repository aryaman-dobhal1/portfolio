"use client";
/* First-visit boot sequence. Progress is driven by real milestones (fonts, WebGL, shapes,
   hydration), floored by a short minimum so it reads as a beat, not a flash. */

const STEPS = ["fonts", "gl", "shapes", "hydrate"] as const;
export type Step = (typeof STEPS)[number];
export type LogLine = { step: Step; ms: number; detail: string };

const MIN_MS = 1700;
const st = {
  active: false, t0: 0, marks: new Map<Step, LogLine>(), done: false,
  doneCbs: [] as (() => void)[], logCbs: new Set<(l: LogLine[]) => void>(),
};

export const boot = {
  /** Read once on the client: did the inline script decide to play the boot? */
  init() {
    if (typeof document === "undefined") return false;
    if (st.t0) return st.active;
    st.t0 = performance.now();
    st.active = document.documentElement.classList.contains("booting");
    if (!st.active) { st.done = true; st.doneCbs.splice(0).forEach((f) => f()); }
    return st.active;
  },
  get active() { boot.init(); return st.active && !st.done; },
  mark(step: Step, detail: string) {
    if (st.marks.has(step)) return;
    st.marks.set(step, { step, ms: Math.round(performance.now() - st.t0), detail });
    const lines = STEPS.filter((s) => st.marks.has(s)).map((s) => st.marks.get(s)!);
    st.logCbs.forEach((f) => f(lines));
  },
  onLog(f: (l: LogLine[]) => void) { st.logCbs.add(f); return () => { st.logCbs.delete(f); }; },
  /** 0..1: the share of milestones reached, never faster than the minimum duration. */
  progress() {
    if (!st.active) return 1;
    const real = st.marks.size / STEPS.length, time = (performance.now() - st.t0) / MIN_MS;
    return Math.min(real, time, 1);
  },
  finish() {
    if (st.done) return;
    st.done = true;
    try { sessionStorage.setItem("booted", "1"); } catch {}
    document.documentElement.classList.remove("booting");
    st.doneCbs.splice(0).forEach((f) => f());
  },
  onDone(f: () => void) { boot.init(); if (st.done) f(); else st.doneCbs.push(f); },
};

