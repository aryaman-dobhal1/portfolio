"use client";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#";

/** Scroll-driven reveals for everything marked with data-* hooks. Off under reduced motion. */
export default function ScrollFX() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = <T extends Element = HTMLElement>(s: string) => gsap.utils.toArray<T>(s);

      // Headings: characters rise out of masked lines.
      q("[data-split]").forEach((el) => {
        SplitText.create(el, {
          type: "lines,chars", mask: "lines", linesClass: "split-line", autoSplit: true,
          onSplit: (self) => gsap.from(self.chars, {
            yPercent: 115, duration: 1.05, ease: "expo.out", stagger: 0.022,
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          }),
        });
      });

      // Case titles decode like a terminal.
      q("[data-scramble]").forEach((el) => {
        const text = el.textContent ?? "";
        ScrollTrigger.create({
          trigger: el, start: "top 88%", once: true,
          onEnter: () => gsap.to(el, { duration: 1.1, scrambleText: { text, chars: CHARS, speed: 0.5, revealDelay: 0.15 } }),
        });
      });

      // Blocks rise in, in batches.
      gsap.set("[data-reveal='up']", { autoAlpha: 0, y: 36 });
      ScrollTrigger.batch("[data-reveal='up']", {
        start: "top 90%", once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, overwrite: true }),
      });

      // Previews wipe open from the centre, content settles from a slight zoom.
      q("[data-reveal='clip']").forEach((el) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 82%", once: true } });
        tl.from(el, { clipPath: "inset(18% 22% 18% 22%)", autoAlpha: 0, duration: 1.2, ease: "expo.out" })
          .from(el.querySelector(".pv-body"), { scale: 1.08, duration: 1.4, ease: "expo.out" }, 0);
      });

      // Corner brackets draw in.
      q(".frame").forEach((el) => {
        gsap.from(el, { "--b": "0px", duration: 0.9, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });

      // Section rules extend from the left.
      q(".rule").forEach((el) => {
        gsap.from(el, { scaleX: 0, duration: 1.3, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });

      // Parallax drift.
      q("[data-speed]").forEach((el) => {
        const s = parseFloat(el.dataset.speed || "0");
        gsap.fromTo(el, { yPercent: s * 10 }, { yPercent: -s * 10, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });

      // Numbers count up when they arrive.
      q("[data-count]").forEach((el) => {
        const to = parseFloat(el.dataset.count || "0");
        gsap.fromTo(el, { textContent: 0 }, { textContent: to, duration: 1.6, ease: "power2.out", snap: { textContent: 1 },
          scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });

      // Section kickers type themselves out.
      q(".kick").forEach((el) => {
        const text = el.textContent ?? "";
        ScrollTrigger.create({ trigger: el, start: "top 92%", once: true,
          onEnter: () => gsap.to(el, { duration: 0.9, scrambleText: { text, chars: "abcdefghijklmnopqrstuvwxyz", speed: 0.6 } }) });
      });

      // Page progress hairline under the nav.
      gsap.to(".navprog", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
    });

    // Magnetic buttons: they lean toward the pointer and spring back.
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const offs: (() => void)[] = [];
      gsap.utils.toArray<HTMLElement>(".btn, .cbtns a, .cbtns button").forEach((b) => {
        const x = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" }), y = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
        const move = (e: PointerEvent) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.4); };
        const leave = () => { gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)", overwrite: true }); };
        b.addEventListener("pointermove", move); b.addEventListener("pointerleave", leave);
        offs.push(() => { b.removeEventListener("pointermove", move); b.removeEventListener("pointerleave", leave); });
      });
      return () => offs.forEach((f) => f());
    });

    // Fonts can shift layout; re-measure once they're in.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  });
  return null;
}
