"use client";
import Lenis from "lenis";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

type Scroll = { lenis: Lenis | null; scrollTo: (target: string | HTMLElement | number) => void };
const Ctx = createContext<Scroll>({ lenis: null, scrollTo: () => {} });
export const useSmoothScroll = () => useContext(Ctx);

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const ref = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const l = new Lenis({ lerp: 0.09 });
    ref.current = l;
    setLenis(l);
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); ref.current = null; setLenis(null); };
  }, []);

  const scrollTo: Scroll["scrollTo"] = (target) => {
    const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
    if (el === null) return;
    if (ref.current) ref.current.scrollTo(el as HTMLElement | number, { offset: -60, duration: 1.4 });
    else if (typeof el === "number") window.scrollTo({ top: el });
    else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  // In-page anchor links go through the smooth scroller.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      const href = a?.getAttribute("href");
      if (!a || !href || href.length < 2 || href.startsWith("#case-")) return;
      const el = document.querySelector<HTMLElement>(href);
      if (!el) return;
      e.preventDefault();
      scrollTo(el);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  });

  return <Ctx.Provider value={{ lenis, scrollTo }}>{children}</Ctx.Provider>;
}
