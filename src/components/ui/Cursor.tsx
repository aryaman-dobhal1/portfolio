"use client";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const tx = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (prefersReducedMotion() || !matchMedia("(pointer: fine)").matches || !ref.current) return;
    const el = ref.current;
    const qx = gsap.quickTo(el, "x", { duration: 0.25, ease: "power3" });
    const qy = gsap.quickTo(el, "y", { duration: 0.25, ease: "power3" });
    const move = (e: PointerEvent) => {
      qx(e.clientX); qy(e.clientY);
      if (tx.current) tx.current.textContent = `x ${String(e.clientX | 0).padStart(4, "0")} y ${String(e.clientY | 0).padStart(4, "0")}`;
      const t = e.target as HTMLElement;
      el.classList.toggle("big", !!t.closest?.("a,button,[role=button],.layer,.pv-wrap"));
    };
    const leave = () => (el.style.opacity = "0");
    const enter = () => (el.style.opacity = "1");
    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    document.documentElement.addEventListener("pointerenter", enter);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.removeEventListener("pointerenter", enter);
    };
  }, []);
  return <div className="cur" ref={ref} aria-hidden="true"><span ref={tx} /></div>;
}
