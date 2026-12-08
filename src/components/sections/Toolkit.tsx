"use client";
import { useRef } from "react";
import { toolkit } from "@/data/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { sfx } from "@/lib/sound";

/* Two counter-rotating 3D rings of words: tools outside, methods inside, around a gyroscope core.
   Scrolling spins them, scroll speed whips them faster, the pointer tilts the whole rig. */

function Ring({ words, cls }: { words: string[]; cls: string }) {
  return (
    <div className={`ring ${cls}`}>
      {words.map((w, i) => (
        <span key={w} style={{ "--a": `${(i * 360) / words.length}deg` } as React.CSSProperties} aria-hidden="true">
          {w}<sup>{String(4000 + ((w.length * 7919 + i * 104729) % 5000))}</sup>
        </span>
      ))}
    </div>
  );
}

export default function Toolkit() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const rig = el.querySelector<HTMLElement>(".rig")!;
    const rings = [...el.querySelectorAll<HTMLElement>(".ring")];
    const spans = rings.map((r) => [...r.querySelectorAll<HTMLElement>("span")]);
    const base = spans.map((s) => s.map((x) => parseFloat(x.style.getPropertyValue("--a"))));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = { rot: 0, vel: 0, scroll: 0, tx: 0, ty: 0, mx: 0, my: 0 };
    const last = spans.map((x) => x.map(() => -1));

    const draw = () => {
      rings.forEach((r, k) => {
        const dir = k ? -1.35 : 1, rot = s.rot * dir;
        r.style.setProperty("--r", `${rot}deg`);
        spans[k].forEach((sp, i) => {
          const c = Math.cos(((base[k][i] + rot) * Math.PI) / 180);
          // Only touch the DOM when something visibly changes.
          const o = Math.round((0.12 + Math.max(0, c) * 0.88) * 20) / 20, f = c > 0.93;
          if (last[k][i] !== o) { last[k][i] = o; sp.style.opacity = String(o); }
          if (sp.classList.contains("front") !== f) { sp.classList.toggle("front", f); if (f) sfx.tick(); }
        });
      });
      rig.style.transform = `rotateX(${-20 + s.my * 10}deg) rotateZ(${-6 + s.mx * 6}deg)`;
    };
    if (reduced) { draw(); return; }

    const st = ScrollTrigger.create({
      trigger: el, start: "top bottom", end: "bottom top",
      onUpdate: (self) => { s.scroll = self.progress * 240; s.vel = gsap.utils.clamp(-3, 3, self.getVelocity() / 600); },
    });
    const move = (e: PointerEvent) => { s.tx = e.clientX / innerWidth - 0.5; s.ty = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", move);
    let idle = 0;
    const tick = (_t: number, dt: number) => {
      if (!st.isActive) return;
      idle += dt * 0.006;
      s.vel *= 0.94;
      s.rot += ((s.scroll + idle + s.vel * 30) - s.rot) * 0.08;
      s.mx += (s.tx - s.mx) * 0.06; s.my += (s.ty - s.my) * 0.06;
      draw();
    };
    gsap.ticker.add(tick);
    draw();
    gsap.from(rig, { scale: 0.6, autoAlpha: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 75%", once: true } });
    return () => { gsap.ticker.remove(tick); removeEventListener("pointermove", move); st.kill(); };
  }, { scope: root });

  return (
    <section className="toolkit" ref={root} aria-label="Toolkit">
      <div className="tk-head in">
        <span className="mono">Toolkit</span>
        <span className="mono">{toolkit.tools.length} tools · {toolkit.methods.length} methods</span>
      </div>
      <div className="tk-stage">
        <div className="rig">
          <Ring words={toolkit.tools} cls="outer" />
          <Ring words={toolkit.methods} cls="inner" />
          <div className="gyro" aria-hidden="true"><i /><i /><i /><b /></div>
        </div>
      </div>
      <p className="sr">Tools: {toolkit.tools.join(", ")}. Methods: {toolkit.methods.join(", ")}.</p>
    </section>
  );
}
