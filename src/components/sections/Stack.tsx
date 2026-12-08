"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { caseById, extraSkills, pipeline, type Step } from "@/data/content";
import { useUI } from "@/components/providers/UIProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { sfx } from "@/lib/sound";

const PipelineScene = dynamic(() => import("@/components/three/PipelineScene"), { ssr: false });

function Panel({ s }: { s: Step }) {
  const { openCase } = useUI();
  return (
    <>
      <div className="pp-n"><span className="num">{s.n}</span><span className="mono">/ 04 · {s.name}</span></div>
      <h3>{s.title}</h3>
      <p>{s.body}</p>
      <div className="chips sk">{s.skills.map((k) => <span key={k}>{k}</span>)}</div>
      <div className="used"><span className="mono">Used in</span>
        <div className="chips">{s.usedIn.map((id) => <button key={id} type="button" onClick={() => openCase(id)}>{caseById(id)?.name} ↗</button>)}</div>
      </div>
    </>
  );
}

/** "The pipeline": a pinned 3D stack. Scrolling walks data → vision → language → product. */
export default function Stack() {
  const { scrollTo } = useSmoothScroll();
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const progress = useRef(1);
  const stepRef = useRef(0);
  const hover = useRef(-1);
  const trig = useRef<ScrollTrigger | null>(null);
  const [step, setStep] = useState(0);
  const [pinned, setPinned] = useState(false);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      setPinned(true);
      progress.current = 0;
      trig.current = ScrollTrigger.create({
        trigger: root.current, start: "top top", end: "+=320%", pin: true, scrub: true,
        onUpdate: (self) => {
          progress.current = self.progress;
          const i = Math.max(0, Math.min(3, Math.floor(((self.progress - 0.08) / 0.92) * 4)));
          if (i !== stepRef.current) { stepRef.current = i; setStep(i); sfx.whoosh(i); }
          root.current?.style.setProperty("--pp", String(self.progress));
        },
      });
      return () => { trig.current = null; progress.current = 1; setPinned(false); };
    });
    // Phones: each step card drives the stack as it passes the middle of the screen.
    mm.add("(max-width: 900px)", () => {
      gsap.utils.toArray<HTMLElement>(".pm-step").forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: "top 60%", end: "bottom 60%", onToggle: (s) => { if (s.isActive) { stepRef.current = i; setStep(i); } } });
      });
    });
  }, { scope: root });

  // New step: the panel decodes in.
  useGSAP(() => {
    if (!panel.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const p = panel.current;
    gsap.fromTo(p.children, { y: 26, autoAlpha: 0, filter: "blur(6px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 0.7, stagger: 0.06, ease: "power3.out", overwrite: true });
    const num = p.querySelector(".num");
    if (num) gsap.to(num, { duration: 0.8, scrambleText: { text: pipeline[step].n, chars: "0123456789", speed: 0.6 } });
  }, { dependencies: [step, pinned], scope: root });

  const jump = (i: number) => {
    const t = trig.current;
    if (!t) return;
    scrollTo(t.start + (t.end - t.start) * (0.08 + 0.92 * ((i + 0.5) / 4)) + 60);
  };

  return (
    <section className="pipe" id="stack" ref={root} aria-label="The pipeline">
      <div className="pipe-in" ref={wrap}>
        <div className="pipe-l">
          <span className="mono kick">The pipeline</span>
          <h2 data-split>From raw data to a working product.</h2>
          <div className="pp" ref={panel} aria-live="polite"><Panel s={pipeline[step]} /></div>
        </div>
        <div className="pipe-c">
          <PipelineScene progress={progress} step={stepRef} hover={hover} tagRef={tag} svgRef={svg} wrapRef={wrap} />
        </div>
        <div className="pipe-r">
          <ol className="steps">
            {pipeline.map((s, i) => (
              <li key={s.n}>
                <button type="button" className={i === step ? "on" : ""} onClick={() => jump(i)}
                  onPointerEnter={() => (hover.current = i)} onPointerLeave={() => (hover.current = -1)}>
                  <span className="mono">{s.n}</span><b>{s.name}</b><i style={{ "--f": i <= step ? 1 : 0 } as React.CSSProperties} />
                </button>
              </li>
            ))}
          </ol>
          <div className="also">{extraSkills.map((s) => <div key={s.label}><b>{s.label}</b>{s.value}</div>)}</div>
        </div>
        <div className="ptag mono" ref={tag}>{pipeline[step].n} · {pipeline[step].name.toUpperCase()} LAYER</div>
        <svg className="leads s" ref={svg} aria-hidden="true" />
      </div>
      <div className="pm">
        {pipeline.map((s) => <div className={`pm-step${pipeline[step] === s ? " on" : ""}`} key={s.n}><Panel s={s} /></div>)}
      </div>
    </section>
  );
}
