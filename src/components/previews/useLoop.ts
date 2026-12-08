"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * Steps through a looping storyboard while the preview is on screen.
 * Returns the ref to attach, the current step and a tick that grows every 80ms within a step
 * (for typing and streaming effects). Reduced motion shows the final step, still.
 */
export function useLoop(durations: number[]) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const [step, setStep] = useState(0);
  const [tick, setTick] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) { setStill(true); setStep(durations.length - 1); setTick(999); }
  }, [durations.length]);

  useEffect(() => {
    if (still || !inView) return;
    const t = setTimeout(() => { setStep((s) => (s + 1) % durations.length); setTick(0); }, durations[step]);
    return () => clearTimeout(t);
  }, [step, inView, still, durations]);

  useEffect(() => {
    if (still || !inView) return;
    const i = setInterval(() => setTick((t) => t + 1), 80);
    return () => clearInterval(i);
  }, [inView, still, step]);

  return { ref, step, tick };
}

/** Text typed out by tick. */
export const typed = (s: string, tick: number, speed = 1) => s.slice(0, Math.min(s.length, Math.floor(tick * speed)));
