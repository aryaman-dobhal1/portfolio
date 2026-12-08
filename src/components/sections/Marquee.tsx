"use client";
import { useRef } from "react";
import { marquee } from "@/data/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Endless ticker that speeds up, reverses and skews with scroll velocity. */
export default function Marquee() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const track = root.current!.querySelector(".mtrack")!;
      const loop = gsap.to(track, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
      const skew = gsap.quickTo(track, "skewX", { duration: 0.4, ease: "power3" });
      let dir = 1;
      ScrollTrigger.create({
        trigger: root.current, start: "top bottom", end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity();
          if (Math.abs(v) > 20) dir = v > 0 ? 1 : -1;
          gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 250, 6)), duration: 0.25, overwrite: true });
          gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.25, ease: "power2.out" });
          skew(gsap.utils.clamp(-8, 8, -v / 300));
        },
      });
    });
  }, { scope: root });
  const items = [...marquee, ...marquee];
  return (
    <div className="marquee" ref={root} aria-label="Technologies I work with">
      <div className="mtrack">{items.map((t, i) => <span key={i} aria-hidden={i >= marquee.length}>{t}</span>)}</div>
    </div>
  );
}
