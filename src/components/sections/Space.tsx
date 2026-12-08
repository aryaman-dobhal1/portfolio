"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cases, type PreviewKey } from "@/data/content";
import { useUI } from "@/components/providers/UIProvider";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { loadModel, loadSpace, query, STAGE_COLORS, type Hit, type Space as SpaceData } from "@/lib/space";
import type { Focus } from "@/components/three/SpaceScene";
import { sfx } from "@/lib/sound";

const SpaceScene = dynamic(() => import("@/components/three/SpaceScene"), { ssr: false });
const SUGGEST = ["spot a fake video", "chat with my PDFs", "runs fully offline", "track a hand", "store vectors"];
const KIND = { project: "Project", method: "Method", tool: "Tool", lang: "Language" } as const;
const accent = Object.fromEntries(cases.map((c) => [c.id, c.accent]));

type Status = { s: "idle" } | { s: "loading"; p: number } | { s: "ready" } | { s: "thinking" } | { s: "error" };

export default function Space() {
  const { openCase } = useUI();
  const root = useRef<HTMLElement>(null);
  const [space, setSpace] = useState<SpaceData | null>(null);
  const focus = useRef<Focus>({ hover: -1, pin: -1, query: null });
  const entry = useRef(0);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const qLabel = useRef<HTMLSpanElement>(null);
  const [act, setAct] = useState(-1);
  const [q, setQ] = useState<{ text: string; hits: Hit[] } | null>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>({ s: "idle" });
  const qid = useRef(0);

  // Fetch the vectors a little before the section arrives.
  useEffect(() => {
    const el = root.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { loadSpace().then(setSpace); io.disconnect(); } }, { rootMargin: "800px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The space bangs open when it scrolls into view.
  useGSAP(() => {
    if (!space) return;
    if (prefersReducedMotion()) { entry.current = 1; return; }
    gsap.to(entry, { current: 1, duration: 2.6, ease: "power2.out", scrollTrigger: { trigger: root.current, start: "top 65%", once: true } });
  }, { dependencies: [space], scope: root });

  const sync = () => setAct(focus.current.hover >= 0 ? focus.current.hover : focus.current.pin);
  const onHover = (i: number) => { focus.current.hover = i; sync(); if (i >= 0 && space) sfx.node(space.nodes[i].p[1]); };
  const onPick = (i: number) => { focus.current.pin = i === focus.current.pin ? -1 : i; sync(); if (i >= 0) sfx.click(); };

  const ask = async (t: string) => {
    const v = t.trim(); if (!v || !space) return;
    setText(v); focus.current.pin = -1; sync();
    try {
      if (status.s !== "ready") setStatus({ s: "loading", p: 0 });
      await loadModel((p) => setStatus({ s: "loading", p }));
      setStatus({ s: "thinking" });
      const r = await query(space, v);
      focus.current.query = { ...r, id: ++qid.current };
      setQ({ text: v, hits: r.hits });
      setStatus({ s: "ready" });
      sfx.chime(r.hits.slice(0, 3).map((h) => h.s));
    } catch (e) { console.error("space query failed", e); setStatus({ s: "error" }); }
  };
  const clear = () => { focus.current.query = null; focus.current.pin = -1; setQ(null); setText(""); sync(); };

  const node = space && act >= 0 ? space.nodes[act] : null;
  const rows: { i: number; s: number }[] = node ? node.nn.slice(0, 5).map(([i, s]) => ({ i, s })) : q ? q.hits : [];

  return (
    <section className="space band" id="space" ref={root} aria-label="Latent space">
      <div className="in">
        <div className="phead">
          <div>
            <span className="mono kick">Latent space</span>
            <h2 data-split>Everything I know, as vectors.</h2>
          </div>
          <p data-reveal="up">Every project and skill embedded with MiniLM and projected from 384 dimensions down to three. Distance is meaning. Hover a point to see its true nearest neighbours, or ask a question: it&apos;s embedded right here in your browser.</p>
        </div>
      </div>
      <div className="sp-stage frame">
        <div className="sp-canvas">
        {space && <SpaceScene space={space} focus={focus} entry={entry} labels={labels} qLabel={qLabel} onHover={onHover} onPick={onPick} />}
        <div className="sp-labels" aria-hidden="true">
          {space?.nodes.map((n, i) => (
            <span key={n.id} ref={(el) => { labels.current[i] = el; }} className={`sl ${n.kind}`} style={{ opacity: 0, color: n.case ? accent[n.case] : undefined }}>{n.label}</span>
          ))}
          <span ref={qLabel} className="sl ql" style={{ opacity: 0 }}>“{q?.text}”</span>
        </div>
        </div>

        <div className="sp-hud tl mono">
          <span>{space ? space.nodes.length : "--"} vectors · 384-d → 3-d · cosine</span>
          <span className="dim">Drag to orbit · click to pin</span>
        </div>
        <div className="sp-hud lgd mono">
          {["Data", "Vision", "Language", "Product"].map((s, k) => <span key={s}><i style={{ background: STAGE_COLORS[k] }} />{s}</span>)}
          <span><i className="pj" />Project</span>
        </div>

        <aside className="sp-panel" aria-live="polite">
          {node ? (
            <>
              <span className="mono k">{KIND[node.kind]} · {space!.stages[node.cat]}</span>
              <h3 style={{ color: node.case ? accent[node.case] : undefined }}>{node.label}</h3>
              <span className="mono sub">Nearest neighbours</span>
            </>
          ) : q ? (
            <>
              <span className="mono k">Your query · embedded locally</span>
              <h3 className="qt">“{q.text}”</h3>
              <span className="mono sub">Closest in the space</span>
            </>
          ) : (
            <>
              <span className="mono k">Vector search</span>
              <h3>Point at anything.</h3>
              <p>Lines show real cosine similarity between sentence embeddings, not a hand-drawn map.</p>
            </>
          )}
          {rows.length > 0 && space && (
            <ol className="nn">
              {rows.map(({ i, s }) => (
                <li key={i}>
                  <button type="button" onClick={() => onPick(i)} onPointerEnter={() => onHover(i)} onPointerLeave={() => onHover(-1)}>
                    <span>{space.nodes[i].label}</span><b>{s.toFixed(2)}</b>
                    <i style={{ transform: `scaleX(${Math.max(0.04, s)})`, background: space.nodes[i].case ? accent[space.nodes[i].case!] : STAGE_COLORS[space.nodes[i].cat] }} />
                  </button>
                </li>
              ))}
            </ol>
          )}
          {node?.case && <button type="button" className="btn solid sm" onClick={() => openCase(node.case as PreviewKey)}>Open case study</button>}
          {(q || focus.current.pin >= 0) && <button type="button" className="sp-clear mono" onClick={clear}>Reset view</button>}
        </aside>

        <form className="sp-search" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
          <div className="sp-field">
            <span className="mono">⌕</span>
            <input value={text} onChange={(e) => setText(e.target.value)} onFocus={() => { if (status.s === "idle") { setStatus({ s: "loading", p: 0 }); loadModel((p) => setStatus({ s: "loading", p })).then(() => setStatus({ s: "ready" }), () => setStatus({ s: "error" })); } }}
              placeholder="Ask the space: “detect fake faces”" aria-label="Search the embedding space" />
            <button type="submit" className="mono">Embed ↵</button>
          </div>
          <div className="sp-meta">
            <span className="mono st">
              {status.s === "loading" ? <>Loading MiniLM in your browser · {Math.round(status.p * 100)}%<i style={{ transform: `scaleX(${status.p})` }} /></>
                : status.s === "thinking" ? "Embedding…"
                : status.s === "error" ? "Couldn't load the model. Try again."
                : status.s === "ready" ? "Model ready · runs on your device, nothing is sent"
                : "Runs on your device. Nothing you type is sent anywhere."}
            </span>
            <span className="chips">{SUGGEST.map((s) => <button type="button" key={s} onClick={() => ask(s)}>{s}</button>)}</span>
          </div>
        </form>
      </div>
    </section>
  );
}
