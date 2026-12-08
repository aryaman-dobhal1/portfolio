"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cases, profile } from "@/data/content";
import { useUI } from "@/components/providers/UIProvider";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { sfx } from "@/lib/sound";
import { boot, type LogLine } from "@/lib/boot";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";

const Swarm = dynamic(() => import("@/components/three/Swarm"), { ssr: false });

export default function Hero() {
  const { openCase } = useUI();
  const [active, setActive] = useState(-1);
  const [hold, setHold] = useState(false);
  const hero = useRef<HTMLElement>(null);
  const sel = useRef<HTMLDivElement>(null);
  const lede = useRef<HTMLParagraphElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const opts = useRef<(HTMLDivElement | null)[]>([]);
  const scroll = useRef(0);
  const holdT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const nm = useRef<HTMLSpanElement>(null);
  const dot = useRef<HTMLElement>(null);
  const [log, setLog] = useState<LogLine[]>([]);
  const [booting, setBooting] = useState(false);
  const { lenis } = useSmoothScroll();

  // Boot: real milestones drive a counter that sits where the name goes, then becomes the name.
  useEffect(() => {
    if (!boot.init()) return;
    setBooting(true);
    const off = boot.onLog(setLog);
    boot.mark("hydrate", "React 19 · Next.js 16 · client ready");
    document.fonts?.ready.then(() => boot.mark("fonts", "Share Tech Mono · Inter · JetBrains Mono"));
    const glT = setTimeout(() => boot.mark("gl", "software fallback"), 3500);
    const safety = setTimeout(() => boot.finish(), 6500);
    let raf = 0, full = 0;
    const loop = () => {
      const p = boot.progress();
      if (nm.current) nm.current.textContent = String(Math.round(p * 100)).padStart(3, "0");
      document.documentElement.classList.add("boot-live");
      if (p >= 1) { full ||= performance.now(); if (performance.now() - full > 320) { boot.finish(); return; } }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    boot.onDone(() => { if (dot.current) dot.current.textContent = "."; setTimeout(() => setBooting(false), 900); });
    return () => { cancelAnimationFrame(raf); clearTimeout(glT); clearTimeout(safety); off(); };
  }, []);
  useEffect(() => {
    if (!lenis || !boot.active) return;
    lenis.stop(); boot.onDone(() => lenis.start());
  }, [lenis]);

  // The swarm settles as the core first, then starts touring the projects.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    boot.onDone(() => { t = setTimeout(() => setActive((a) => (a < 0 ? 0 : a)), prefersReducedMotion() ? 0 : 2200); });
    return () => clearTimeout(t);
  }, []);

  const pick = (i: number) => {
    setActive(i); setHold(true);
    clearTimeout(holdT.current);
    holdT.current = setTimeout(() => setHold(false), 9000);
  };

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ paused: true, delay: 0.15 });
      const nav = document.querySelector(".nav");
      if (nav) tl.from(nav, { yPercent: -100, autoAlpha: 0, duration: 0.9, ease: "expo.out" }, 0.4);
      tl.to(".hero h1 .nm", { duration: 1.4, scrambleText: { text: profile.name, chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", speed: 0.5, revealDelay: 0.25 } }, 0)
        .from(".hero-copy > :not(h1)", { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08, ease: "power3.out" }, 0.3)
        .from(".sel > *", { x: 40, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" }, 0.6)
        .from(".hero-foot > *", { y: 12, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.9);
      boot.onDone(() => tl.play());
      // Scrolling away: copy drifts up faster than the page, the swarm lifts and loosens.
      gsap.to(".hero-copy, .sel", { yPercent: -18, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(scroll, { current: 1, ease: "none", scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom top", scrub: true } });
    });
  }, { scope: hero });

  const shape = active < 0 ? "core" : cases[active].shape;
  useEffect(() => { if (active >= 0) sfx.chord(shape); }, [active, shape]);

  return (
    <section className="hero" id="hero" ref={hero} aria-label="Introduction">
      <div className="stage">
        <Swarm shape={shape} heroRef={hero} svgRef={svg} getActiveEl={() => opts.current[active] ?? null}
          getBounds={() => ({ left: lede.current?.getBoundingClientRect().right ?? 0, right: sel.current?.getBoundingClientRect().left ?? 0 })}
          scrollRef={scroll} />
      </div>
      <svg className="leads h" ref={svg} aria-hidden="true" />
      <div className="hero-copy">
        <h1><span className="nm" ref={nm}>{profile.name}</span><b ref={dot}>{booting ? "%" : "."}</b></h1>
        <p className="role">{profile.role}</p>
        <p className="lede" ref={lede}>{profile.intro}</p>
        <div className="ctas"><a className="btn solid" href="#work">See the work →</a><a className="btn" href="#contact">Get in touch</a></div>
        <p className="mono hint">Move through the swarm. Click it to send a pulse.</p>
      </div>
      <div className={`sel${hold ? " hold" : ""}`} ref={sel}>
        <span className="mono">Featured work</span>
        {cases.map((c, i) => (
          <div key={c.id} ref={(el) => { opts.current[i] = el; }} className={`opt${i === active ? " on" : ""}`} role="button" tabIndex={0} aria-pressed={i === active}
            onClick={(e) => { if (!(e.target as HTMLElement).closest("a")) pick(i); }}
            onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) { e.preventDefault(); pick(i); } }}>
            <span className="mono">{c.kind}</span>
            <strong>{c.name}</strong>
            <span className="more"><span><p>{c.one}</p><a href={`#case-${c.id}`} onClick={(e) => { e.preventDefault(); openCase(c.id); }}>Read case study →</a></span></span>
            <span className="pr" onAnimationEnd={() => { if (i === active) setActive((i + 1) % cases.length); }} />
          </div>
        ))}
      </div>
      {booting && (
        <div className="boot-log mono" aria-hidden="true">
          <div className="bh">aryaman.model · cold start</div>
          {log.map((l) => (
            <div className="bline" key={l.step}><span className="ms">[{String(l.ms).padStart(4, " ")}ms]</span><b>{l.step}</b><span className="dt">{l.detail}</span><i>✓</i></div>
          ))}
          <div className="bline cur"><span className="ms">[ ....ms]</span><b>{log.length >= 4 ? "ready" : "loading"}</b><span className="caret" /></div>
        </div>
      )}
      <div className="hero-foot">
        <span className="mono">Based in {profile.location}<br />CV · LLMs · Agents</span>
        <span className="c"><i className="dot" />Open to AI/ML internships</span>
        <span className="mono r">Scroll ↓</span>
      </div>
    </section>
  );
}
