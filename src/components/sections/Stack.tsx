"use client";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { caseById, extraSkills, layers } from "@/data/content";
import { useUI } from "@/components/providers/UIProvider";
import { gsap, useGSAP } from "@/lib/gsap";

const LayerStack = dynamic(() => import("@/components/three/LayerStack"), { ssr: false });

export default function Stack() {
  const { openCase } = useUI();
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const progress = useRef(1);
  const hover = useRef(-1);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      progress.current = 0;
      gsap.to(progress, { current: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "+=140%", pin: true, scrub: 1 } });
      return () => { progress.current = 1; };
    });
  }, { scope: root });

  return (
    <section className="stack band" id="stack" ref={root} aria-label="Skills">
      <div className="in sgrid" ref={wrap}>
        <div>
          <h2 data-split>Engineered layer by layer.</h2>
          <p className="lede" data-reveal="up">Every project I ship has all four layers: an interface people touch, services that hold up, a real database, and a model doing actual work. Hover a layer to lift it.</p>
          <div className="also">
            {extraSkills.map((s) => <div key={s.label} data-reveal="up"><b>{s.label}</b>{s.value}</div>)}
          </div>
        </div>
        <div className="sview">
          <LayerStack progress={progress} hover={hover} svgRef={svg} wrapRef={wrap} labels={labels} />
        </div>
        <div className="layers">
          {layers.map((l, i) => (
            <div key={l.name} ref={(el) => { labels.current[i] = el; }} className="layer frame" tabIndex={0} data-reveal="up"
              onPointerEnter={() => (hover.current = i)} onPointerLeave={() => hover.current === i && (hover.current = -1)}
              onFocus={() => (hover.current = i)} onBlur={() => hover.current === i && (hover.current = -1)}>
              <h3>{l.name}</h3>
              <p>{l.skills}</p>
              <div className="chips">
                {l.usedIn.map((id) => <button key={id} type="button" onClick={() => openCase(id)}>{caseById(id)?.name}</button>)}
              </div>
            </div>
          ))}
        </div>
        <svg className="leads s" ref={svg} aria-hidden="true" />
      </div>
    </section>
  );
}
