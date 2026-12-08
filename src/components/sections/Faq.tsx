"use client";
import { useEffect, useRef, useState } from "react";
import { certifications } from "@/data/content";
import { useUI } from "@/components/providers/UIProvider";

const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });

/** Tiles light up around the pointer: one listener on the grid sets a spotlight per tile. */
function useSpotlight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const g = ref.current; if (!g) return;
    const move = (e: PointerEvent) => {
      g.querySelectorAll<HTMLElement>(".bt").forEach((t) => {
        const r = t.getBoundingClientRect();
        t.style.setProperty("--mx", `${e.clientX - r.left}px`); t.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    g.addEventListener("pointermove", move);
    return () => g.removeEventListener("pointermove", move);
  }, []);
  return ref;
}

const focus = [
  { k: "Computer vision", v: "Detection, landmarks, Grad-CAM" },
  { k: "LLMs & RAG", v: "Grounded answers, vector search" },
  { k: "AI agents", v: "Local models, tools, memory" },
];

export default function Faq() {
  const { openCase } = useUI();
  const grid = useSpotlight();
  const [time, setTime] = useState("--:--");
  useEffect(() => { const t = () => setTime(fmt.format(new Date())); t(); const i = setInterval(t, 15000); return () => clearInterval(i); }, []);

  return (
    <section className="band" id="faq" aria-label="Need to know">
      <div className="in bento" ref={grid}>
        <div className="bt bt-head">
          <span className="mono kick">// Need to know</span>
          <h2 data-split>The short version.</h2>
          <p className="lede">For recruiters and anyone skimming.</p>
        </div>

        <div className="bt bt-look" data-reveal="up">
          <span className="bt-k">What I&apos;m looking for</span>
          <p className="bt-big">An <em>AI/ML engineering</em> internship in computer vision, LLM applications or agents, where models leave the notebook and reach real users.</p>
        </div>

        <div className="bt bt-how" data-reveal="up">
          <span className="bt-k">How I work</span>
          <p>Problem first, model second. I start from what the system has to do in the real world, then pick the smallest model that does it reliably.</p>
          <p>I make the reasoning visible: Grad-CAM heatmaps, cited sources, confidence scores. A prediction you can&apos;t check is hard to trust.</p>
          <p>Then I ship it: behind an API, with async inference and an interface people can actually use.</p>
        </div>

        <button type="button" className="bt bt-now" data-reveal="up" onClick={() => openCase("luna")}>
          <span className="bt-k"><i className="dot" />Currently building</span>
          <b>Luna</b>
          <span>A local AI desktop agent on Ollama, with plugin skills and memory.</span>
          <span className="go">Open case study ↗</span>
        </button>

        <div className="bt bt-where" data-reveal="up">
          <span className="bt-k">Based in</span>
          <b>India</b>
          <span className="mono">IST {time} · UTC+5:30</span>
        </div>

        <div className="bt bt-focus" data-reveal="up">
          <span className="bt-k">Focus</span>
          <ul>{focus.map((f) => <li key={f.k}><b>{f.k}</b><span>{f.v}</span></li>)}</ul>
        </div>

        <div className="bt bt-cert" data-reveal="up">
          <span className="bt-k">Certifications</span>
          {certifications.map((c) => <p key={c.name}><b>{c.name}</b>{c.desc}</p>)}
        </div>

      </div>
    </section>
  );
}
