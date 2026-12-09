"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useRef } from "react";
import { cases, repoUrl } from "@/data/content";
import { previews } from "@/components/previews";
import { useUI } from "@/components/providers/UIProvider";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import ArchFlow from "./ArchFlow";

export default function CaseDialog() {
  const { caseId, setCase } = useUI();
  const body = useRef<HTMLDivElement>(null);
  const i = cases.findIndex((c) => c.id === caseId);
  const c = i >= 0 ? cases[i] : null;
  const next = cases[(i + 1) % cases.length];
  const go = (d: number) => { setCase(cases[(i + d + cases.length) % cases.length].id); body.current?.scrollTo({ top: 0 }); };
  const Preview = c ? previews[c.id] : null;

  // Each case animates in: hero pieces stagger up, sections reveal as you scroll the dialog.
  useGSAP(() => {
    const b = body.current;
    if (!b || !c || prefersReducedMotion()) return;
    const tl = gsap.timeline({ delay: 0.05 });
    tl.from(b.querySelectorAll(".csx-hero [data-in]"), { y: 40, autoAlpha: 0, duration: 0.9, stagger: 0.07, ease: "expo.out" })
      .from(b.querySelector(".csx-pv"), { rotationX: 24, rotationY: -18, z: -200, autoAlpha: 0, duration: 1.3, ease: "expo.out" }, 0.1)
      .from(b.querySelectorAll(".csx-stats b[data-n]"), { textContent: 0, duration: 1.2, ease: "power2.out", snap: { textContent: 1 }, stagger: 0.1 }, 0.3);
    b.querySelectorAll<HTMLElement>(".csx-sec").forEach((s) => {
      gsap.from(s.children, { y: 34, autoAlpha: 0, duration: 0.8, stagger: 0.06, ease: "power3.out",
        scrollTrigger: { trigger: s, scroller: b, start: "top 88%", once: true } });
    });
  }, { dependencies: [c?.id], revertOnUpdate: true });

  return (
    <Dialog.Root open={!!c} onOpenChange={(o) => !o && setCase(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="dlg csx" aria-describedby={undefined} onOpenAutoFocus={(e) => { e.preventDefault(); body.current?.focus(); }}
          style={c ? ({ "--acc": c.accent } as React.CSSProperties) : undefined}>
          {c && Preview && (
            <>
              <div className="dlg-bar">
                <span className="sp"><b>{String(i + 1).padStart(2, "0")}</b> / {String(cases.length).padStart(2, "0")} · Case study</span>
                <button type="button" onClick={() => go(-1)}>← Prev</button>
                <button type="button" onClick={() => go(1)}>Next →</button>
                <Dialog.Close>Close ✕</Dialog.Close>
              </div>
              <div className="dlg-body" ref={body} tabIndex={-1} data-lenis-prevent>
                <header className="csx-hero">
                  <i className="csx-aura" aria-hidden="true" />
                  <div className="csx-copy">
                    <div className="cmeta" data-in><b>{c.period}</b><span>{c.kind}</span>{c.active && <span className="live">● Active</span>}</div>
                    <Dialog.Title asChild><h2 data-in>{c.name}</h2></Dialog.Title>
                    <p className="one" data-in>{c.one}</p>
                    <div className="csx-stats" data-in>
                      {c.stats.map(([v, l]) => <div key={l}><b data-n={/^\d+$/.test(v) ? "" : undefined}>{v}</b><span>{l}</span></div>)}
                    </div>
                    <div className="cbtns" data-in>{c.demo && <a className="btn solid" href={c.demo} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}<a className={c.demo ? "btn" : "btn solid"} href={repoUrl(c.repo)} target="_blank" rel="noopener noreferrer">View source ↗</a></div>
                  </div>
                  <div className="csx-pv"><Preview key={c.id} /></div>
                </header>

                <section className="csx-sec csx-problem">
                  <span className="k">01 — The problem</span>
                  <p className="big">{c.problem}</p>
                </section>

                <section className="csx-sec">
                  <span className="k">02 — What I built</span>
                  <div className="built">
                    {c.built.map((b, n) => <div className="bcard" key={b}><i>{String(n + 1).padStart(2, "0")}</i><p>{b}</p></div>)}
                  </div>
                </section>

                <section className="csx-sec">
                  <span className="k">03 — Architecture</span>
                  <ArchFlow arch={c.arch} key={c.id} />
                </section>

                <section className="csx-sec csx-detail">
                  <span className="k">04 — The detail that matters</span>
                  <p>{c.detail}</p>
                </section>

                <section className="csx-sec">
                  <span className="k">05 — Stack</span>
                  <div className="chips big">{c.stack.map((s) => <span key={s}>{s}</span>)}</div>
                </section>

                <button type="button" className="csx-next" onClick={() => go(1)} style={{ "--acc": next.accent } as React.CSSProperties}>
                  <span className="mono">Next case study</span>
                  <b>{next.name} →</b>
                </button>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
