"use client";
import { cases, more, repoUrl } from "@/data/content";
import { previews } from "@/components/previews";
import { useUI } from "@/components/providers/UIProvider";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useEffect, useRef } from "react";

const THUMBS: Record<string, string> = {
  vault: `<path d="M160 30l46 16v40c0 30-20 52-46 62c-26-10-46-32-46-62V46z" class="s"/><path d="M160 44l34 12v30c0 22-15 39-34 47c-19-8-34-25-34-47V56z" class="f" opacity=".3"/><path d="M140 92l14 14l28-30" stroke="#a9bbff" stroke-width="3" fill="none"/>${[0, 1, 2, 3].map((i) => `<rect x="${32 + i * 14}" y="${60 + i * 16}" width="44" height="10" class="s" opacity=".35"/><rect x="${244 - i * 14}" y="${60 + i * 16}" width="44" height="10" class="s" opacity=".35"/>`).join("")}`,
  match: (() => { let o = "", seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 7; i++) { const y = 34 + i * 17, a = 30 + rnd() * 60, b = 30 + rnd() * 60;
      o += `<rect x="${130 - a}" y="${y}" width="${a}" height="8" class="f" opacity="${0.4 + rnd() * 0.5}"/><rect x="190" y="${y}" width="${b}" height="8" fill="#a9bbff" opacity=".35"/>`;
      o += i % 2 === 0 ? `<line x1="134" x2="186" y1="${y + 4}" y2="${y + 4}" class="s flow"/>` : `<line x1="138" x2="182" y1="${y + 4}" y2="${y + 4}" class="s" opacity=".15" stroke-dasharray="3 4"/>`; }
    return o; })(),
  graph: (() => { let o = "", seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const n: number[][] = [];
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; n.push([160 + Math.cos(a) * (70 + rnd() * 30), 90 + Math.sin(a) * (44 + rnd() * 20)]); }
    n.forEach((p, i) => { o += `<line x1="160" y1="90" x2="${p[0]}" y2="${p[1]}" class="s ${i % 2 ? "" : "flow"}" opacity=".6"/>`; });
    return o + n.map((p) => `<rect x="${p[0] - 5}" y="${p[1] - 5}" width="10" height="10" fill="#07090d" class="s"/>`).join("") + `<circle cx="160" cy="90" r="14" class="f"/><circle cx="160" cy="90" r="22" class="s"/>`; })(),
};

function TiltCard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c || prefersReducedMotion()) return;
    const rx = gsap.quickTo(c, "rotationX", { duration: 0.5, ease: "power3" }), ry = gsap.quickTo(c, "rotationY", { duration: 0.5, ease: "power3" });
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 8); rx(-((e.clientY - r.top) / r.height - 0.5) * 8); };
    const leave = () => { rx(0); ry(0); };
    c.addEventListener("pointermove", move); c.addEventListener("pointerleave", leave);
    return () => { c.removeEventListener("pointermove", move); c.removeEventListener("pointerleave", leave); };
  }, []);
  return <article className="card frame" ref={ref} data-reveal="up">{children}</article>;
}

export default function Work() {
  const { openCase } = useUI();
  return (
    <section className="band" id="work" aria-label="Work">
      <div className="in">
        <div className="phead">
          <h2 data-split>Selected work.</h2>
          <p data-reveal="up">Four builds, each with a real interface, backend and data layer. The previews show them at work; open any one for the full case study and architecture.</p>
        </div>
        {cases.map((c) => {
          const Preview = previews[c.id];
          return (
            <article className="case" id={c.id} key={c.id}>
              <div className="rule" />
              <div className="pv-wrap" role="button" tabIndex={0} aria-label={`Open the ${c.name} case study`}
                onClick={() => openCase(c.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCase(c.id); } }}>
                <div data-reveal="clip"><Preview /></div>
                <span className="open">Open case study ↗</span>
              </div>
              <div data-speed="0.4">
                <div className="cmeta" data-reveal="up"><b>{c.period}</b><span>{c.kind}</span>{c.active && <span style={{ color: "var(--ok)" }}>● Active</span>}</div>
                <h3 data-scramble>{c.name}</h3>
                <p className="one" data-reveal="up">{c.one}</p>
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
        <div className="grid">
          {more.map((m) => (
            <TiltCard key={m.name}>
              <div className="thumb"><svg viewBox="0 0 320 180" aria-hidden="true" dangerouslySetInnerHTML={{ __html: THUMBS[m.thumb] }} /></div>
              <h3>{m.name}</h3>
              <p>{m.desc}</p>
              <div className="chips">{m.tags.map((t) => <span key={t}>{t}</span>)}</div>
              <a className="src" href={repoUrl(m.repo)} target="_blank" rel="noopener noreferrer"><span>View source</span><span>↗</span></a>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
