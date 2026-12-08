"use client";
import { useEffect, useRef } from "react";
import { cases, more, repoUrl, type More } from "@/data/content";
import { previews } from "@/components/previews";
import { useUI } from "@/components/providers/UIProvider";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/* Live illustrations for the smaller builds. Pure SVG + CSS animation. */
function Thumb({ kind }: { kind: More["thumb"] }) {
  if (kind === "vault") return (
    <svg viewBox="0 0 320 180" aria-hidden="true">
      <g className="z1">{[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 12} y={56 + i * 18} width="46" height="10" className="s" opacity=".35" />)}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={234 - i * 12} y={56 + i * 18} width="46" height="10" className="s" opacity=".35" />)}</g>
      <path d="M160 26l50 17v42c0 33-22 56-50 67c-28-11-50-34-50-67V43z" className="s" />
      <path d="M160 40l38 13v32c0 24-16 42-38 51c-22-9-38-27-38-51V53z" className="f" opacity=".28" />
      <g className="face">
        <circle cx="160" cy="80" r="16" className="s" opacity=".8" />
        <path d="M134 128c4-16 14-24 26-24s22 8 26 24" className="s" opacity=".8" />
      </g>
      <path className="tick" d="M140 92l14 14l28-30" />
      <rect className="scan" x="112" y="30" width="96" height="2" />
    </svg>
  );
  if (kind === "match") {
    const rows = [[62, 44, 1], [48, 70, 0], [80, 52, 1], [36, 30, 0], [70, 64, 1], [52, 78, 1], [40, 36, 0]];
    return (
      <svg viewBox="0 0 320 180" aria-hidden="true">
        <text x="66" y="22" className="lbl">RESUME</text><text x="196" y="22" className="lbl">JOB</text>
        {rows.map(([a, b, hit], i) => (
          <g key={i} style={{ "--i": i } as React.CSSProperties}>
            <rect x={136 - a} y={34 + i * 18} width={a} height="9" className="f bar l" opacity={hit ? 0.9 : 0.35} />
            <rect x="184" y={34 + i * 18} width={b} height="9" fill="#a9bbff" className="bar r" opacity=".4" />
            {hit ? <line x1="140" x2="180" y1={38.5 + i * 18} y2={38.5 + i * 18} className="s flow" /> : <text x="153" y={42 + i * 18} className="miss">×</text>}
          </g>
        ))}
        <text x="160" y="172" textAnchor="middle" className="lbl score">MATCH 71%</text>
      </svg>
    );
  }
  const n = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return [160 + Math.cos(a) * (80 + (i % 3) * 10), 90 + Math.sin(a) * (50 + (i % 2) * 12)]; });
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true">
      <g className="orbit">
        {n.map(([x, y], i) => <line key={i} x1="160" y1="90" x2={x} y2={y} className={`s${i % 2 ? "" : " flow"}`} opacity=".55" />)}
        {n.map(([x, y], i) => <rect key={i} x={x - 5} y={y - 5} width="10" height="10" fill="#07090d" className="s node" style={{ "--i": i } as React.CSSProperties} />)}
      </g>
      <circle cx="160" cy="90" r="26" className="s halo" />
      <circle cx="160" cy="90" r="14" className="f core" />
    </svg>
  );
}

/** 3D card: layers sit at different depths, a glare follows the pointer. */
function Card3D({ m, i }: { m: More; i: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c || prefersReducedMotion()) return;
    const rx = gsap.quickTo(c, "rotationX", { duration: 0.6, ease: "power3" }), ry = gsap.quickTo(c, "rotationY", { duration: 0.6, ease: "power3" });
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      ry((px - 0.5) * 18); rx(-(py - 0.5) * 14);
      c.style.setProperty("--gx", `${px * 100}%`); c.style.setProperty("--gy", `${py * 100}%`);
    };
    const leave = () => { rx(0); ry(0); };
    c.addEventListener("pointermove", move); c.addEventListener("pointerleave", leave);
    return () => { c.removeEventListener("pointermove", move); c.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <article className="card3d" ref={ref}>
      <div className="c3-thumb"><Thumb kind={m.thumb} /></div>
      <div className="c3-body">
        <span className="mono">A/{String(i + 1).padStart(2, "0")} · {m.kind}</span>
        <h3>{m.name}</h3>
        <p>{m.desc}</p>
        <div className="chips">{m.tags.map((t) => <span key={t}>{t}</span>)}</div>
        <a className="src" href={repoUrl(m.repo)} target="_blank" rel="noopener noreferrer"><span>View source</span><span>↗</span></a>
      </div>
      <i className="glare" aria-hidden="true" />
    </article>
  );
}

/** Preview that lies back in 3D and stands up as it scrolls in; tilts toward the pointer. */
function Tilt({ children, flip }: { children: React.ReactNode; flip: boolean }) {
  const outer = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(outer.current, { rotationX: 28, rotationY: flip ? -16 : 16, z: -160, autoAlpha: 0.25 },
        { rotationX: 0, rotationY: 0, z: 0, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: outer.current, start: "top bottom", end: "top 35%", scrub: 0.6 } });
      const c = inner.current!;
      const rx = gsap.quickTo(c, "rotationX", { duration: 0.6, ease: "power3" }), ry = gsap.quickTo(c, "rotationY", { duration: 0.6, ease: "power3" });
      const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 8); };
      const leave = () => { rx(0); ry(0); };
      c.addEventListener("pointermove", move); c.addEventListener("pointerleave", leave);
      return () => { c.removeEventListener("pointermove", move); c.removeEventListener("pointerleave", leave); };
    });
  });
  return <div className="tilt" ref={outer}><div className="tilt-in" ref={inner}>{children}</div></div>;
}

export default function Work() {
  const { openCase } = useUI();
  const grid = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Cards are dealt in from depth.
      gsap.from(".card3d", { rotationX: -60, y: 140, z: -300, autoAlpha: 0, duration: 1.3, ease: "expo.out", stagger: 0.12, transformOrigin: "50% 100%",
        scrollTrigger: { trigger: grid.current, start: "top 85%", once: true } });
    });
  }, { scope: grid });

  return (
    <section className="band work" id="work" aria-label="Work">
      <div className="in">
        <div className="phead">
          <div>
            <span className="mono kick">// Selected work</span>
            <h2 data-split>Four AI systems, shipped.</h2>
          </div>
          <p data-reveal="up">Computer vision, retrieval and agents, each taken past the notebook into something people can use. The previews show them working; open any one for the full case study and architecture.</p>
        </div>
        {cases.map((c, idx) => {
          const Preview = previews[c.id];
          return (
            <article className="case" id={c.id} key={c.id} style={{ "--acc": c.accent } as React.CSSProperties}>
              <div className="rule" />
              <span className="cnum" aria-hidden="true" data-speed="1.2">{String(idx + 1).padStart(2, "0")}</span>
              <div className="pv-wrap" role="button" tabIndex={0} aria-label={`Open the ${c.name} case study`}
                onClick={() => openCase(c.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCase(c.id); } }}>
                <i className="aura" aria-hidden="true" />
                <Tilt flip={idx % 2 === 1}><Preview /></Tilt>
                <span className="open">Open case study ↗</span>
              </div>
              <div className="ctext">
                <div className="cmeta" data-reveal="up"><b>{c.period}</b><span>{c.kind}</span>{c.active && <span className="live">● Active</span>}</div>
                <h3 data-scramble>{c.name}</h3>
                <p className="one" data-reveal="up">{c.one}</p>
                <div className="stats" data-reveal="up">
                  {c.stats.map(([v, l]) => <div key={l}><b data-count={/^\d+$/.test(v) ? v : undefined}>{v}</b><span>{l}</span></div>)}
                </div>
                <ul className="ticks">{c.key.map((k) => <li key={k} data-reveal="up">{k}</li>)}</ul>
                <div className="chips" data-reveal="up">{c.stack.map((s) => <span key={s}>{s}</span>)}</div>
                <div className="cbtns" data-reveal="up">
                  <button className="btn solid" type="button" onClick={() => openCase(c.id)}>Read case study</button>
                  <a className="btn" href={repoUrl(c.repo)} target="_blank" rel="noopener noreferrer">Source ↗</a>
                </div>
              </div>
            </article>
          );
        })}
        <div className="more-h"><h2 data-split>Also built.</h2><p className="mono" data-reveal="up">Smaller builds and experiments</p></div>
        <div className="grid3d" ref={grid}>
          {more.map((m, i) => <Card3D key={m.name} m={m} i={i} />)}
        </div>
      </div>
    </section>
  );
}
