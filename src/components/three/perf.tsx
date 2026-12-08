"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { useUI } from "@/components/providers/UIProvider";

/** Scenes render only while on screen and not covered by a dialog or the command menu. */
export function useSceneLoop(visible: boolean): "always" | "never" {
  const { caseId, paletteOpen, resumeOpen } = useUI();
  return visible && !caseId && !paletteOpen && !resumeOpen ? "always" : "never";
}

/** Drops resolution when frames run slow, and creeps back up when there is headroom. */
export function AdaptiveDpr({ max = 1.5 }: { max?: number }) {
  const setDpr = useThree((s) => s.setDpr);
  const st = useRef({ sum: 0, n: 0, dpr: Math.min(max, typeof window === "undefined" ? 1 : window.devicePixelRatio) });
  useFrame((_, dt) => {
    const s = st.current;
    if (dt > 0.25) return; // tab switches and pauses
    s.sum += dt; s.n++;
    if (s.n < 45) return;
    const avg = s.sum / s.n; s.sum = 0; s.n = 0;
    const cap = Math.min(max, window.devicePixelRatio);
    let next = s.dpr;
    if (avg > 1 / 45) next = Math.max(0.75, s.dpr - 0.25);
    else if (avg < 1 / 58 && s.dpr < cap) next = Math.min(cap, s.dpr + 0.25);
    if (next !== s.dpr) { s.dpr = next; setDpr(next); }
  });
  return null;
}
