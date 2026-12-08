"use client";
import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sound";
import { useUI } from "@/components/providers/UIProvider";

const HIT = "a, button, [role=button], .card3d, .bt, .crow";

/** Wires page-wide events to the synth: hover/click tones, scroll drone, dialog glides. */
export default function SoundBridge() {
  const { caseId, paletteOpen, resumeOpen } = useUI();
  const open = !!caseId || paletteOpen || resumeOpen;
  const was = useRef(open);

  useEffect(() => {
    // Browsers only allow audio after a gesture: restore a saved "on" at the first one.
    if (sfx.wantsOn()) {
      const go = () => { sfx.enable(); off(); };
      const off = () => { removeEventListener("pointerdown", go); removeEventListener("keydown", go); };
      addEventListener("pointerdown", go); addEventListener("keydown", go);
    }
    let last: Element | null = null;
    const over = (e: PointerEvent) => {
      if (!sfx.on || e.pointerType === "touch") return;
      const el = (e.target as Element).closest?.(HIT);
      if (el && el !== last) sfx.hover(e.clientX / innerWidth);
      last = el;
    };
    const click = (e: MouseEvent) => { if (sfx.on && (e.target as Element).closest?.(HIT) && !(e.target as Element).closest(".sndbtn")) sfx.click(); };
    let y = scrollY, t = performance.now(), v = 0, raf = 0;
    const loop = () => {
      const n = performance.now(), dy = Math.abs(scrollY - y), dt = Math.max(n - t, 1);
      v += (Math.min(dy / dt / 4, 1) - v) * 0.1; y = scrollY; t = n;
      sfx.energy(v); raf = requestAnimationFrame(loop);
    };
    const unsub = sfx.subscribe((on) => { cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); });
    addEventListener("pointerover", over); addEventListener("click", click, true);
    return () => { removeEventListener("pointerover", over); removeEventListener("click", click, true); cancelAnimationFrame(raf); unsub(); };
  }, []);

  useEffect(() => { if (was.current !== open) sfx.gliss(open); was.current = open; }, [open]);
  return null;
}

/** Nav toggle: four bars that dance while sound is on. */
export function SoundToggle() {
  const [on, setOn] = useState(false);
  useEffect(() => sfx.subscribe(setOn), []);
  return (
    <button type="button" className={`btn sndbtn${on ? " on" : ""}`} aria-pressed={on} aria-label={on ? "Turn sound off" : "Turn sound on"} onClick={() => sfx.toggle()}>
      <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
      <span className="t">{on ? "Sound" : "Muted"}</span>
    </button>
  );
}
