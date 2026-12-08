"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cases, profile } from "@/data/content";
import { useUI } from "@/components/providers/UIProvider";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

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

  // The swarm assembles as the core first, then starts touring the projects.
  useEffect(() => {
    const t = setTimeout(() => setActive((a) => (a < 0 ? 0 : a)), prefersReducedMotion() ? 0 : 2400);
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
      const tl = gsap.timeline({ delay: 0.2 });
      tl.to(".hero h1 .nm", { duration: 1.6, scrambleText: { text: profile.name, chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ/<>#", speed: 0.4, revealDelay: 0.4 } })
        .from(".hero-copy > :not(h1)", { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08, ease: "power3.out" }, 0.3)
        .from(".sel > *", { x: 40, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" }, 0.6)
        .from(".hero-foot > *", { y: 12, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.9);
      // Scrolling away: copy drifts up faster than the page, the swarm lifts and loosens.
      gsap.to(".hero-copy, .sel", { yPercent: -18, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(scroll, { current: 1, ease: "none", scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom top", scrub: true } });
    });
  }, { scope: hero });

  const shape = active < 0 ? "core" : cases[active].shape;

  return (
    <section className="hero" id="hero" ref={hero} aria-label="Introduction">
      <div className="stage">
        <Swarm shape={shape} heroRef={hero} svgRef={svg} getActiveEl={() => opts.current[active] ?? null}
          getBounds={() => ({ left: lede.current?.getBoundingClientRect().right ?? 0, right: sel.current?.getBoundingClientRect().left ?? 0 })}
          scrollRef={scroll} />
      </div>
      <svg className="leads h" ref={svg} aria-hidden="true" />
      <div className="hero-copy">
        <h1><span className="nm">{profile.name}</span><b>.</b></h1>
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
      <div className="hero-foot">
        <span className="mono">{profile.university.split(",")[0]}, HP<br />B.E. CS · {profile.graduating} · CGPA {profile.cgpa}</span>
        <span className="c"><i className="dot" />Open to internships</span>
        <span className="mono r">Scroll ↓</span>
      </div>
    </section>
  );
}
