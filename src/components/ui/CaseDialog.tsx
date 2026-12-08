"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useRef } from "react";
import { cases, repoUrl } from "@/data/content";
import { previews } from "@/components/previews";
import { useUI } from "@/components/providers/UIProvider";

export default function CaseDialog() {
  const { caseId, setCase } = useUI();
  const body = useRef<HTMLDivElement>(null);
  const i = cases.findIndex((c) => c.id === caseId);
  const c = i >= 0 ? cases[i] : null;
  const go = (d: number) => { setCase(cases[(i + d + cases.length) % cases.length].id); body.current?.scrollTo({ top: 0 }); };
  const Preview = c ? previews[c.id] : null;

  return (
    <Dialog.Root open={!!c} onOpenChange={(o) => !o && setCase(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="dlg cs" aria-describedby={undefined} onOpenAutoFocus={(e) => { e.preventDefault(); body.current?.focus(); }}>
          {c && Preview && (
            <>
              <div className="dlg-bar">
                <span className="sp">Case study {i + 1} of {cases.length}</span>
                <button type="button" onClick={() => go(-1)}>← Prev</button>
                <button type="button" onClick={() => go(1)}>Next →</button>
                <Dialog.Close>Close ✕</Dialog.Close>
              </div>
              <div className="dlg-body" ref={body} tabIndex={-1} data-lenis-prevent>
                <div className="cs-top">
                  <div>
                    <div className="cmeta"><b>{c.period}</b><span>{c.kind}</span>{c.active && <span style={{ color: "var(--ok)" }}>● Active</span>}</div>
                    <Dialog.Title asChild><h2>{c.name}</h2></Dialog.Title>
                    <p className="one">{c.one}</p>
                    <div className="cbtns"><a className="btn solid" href={repoUrl(c.repo)} target="_blank" rel="noopener noreferrer">View source ↗</a></div>
                  </div>
                  <Preview key={c.id} />
                </div>
                <h4>The problem</h4>
                <p className="tx">{c.problem}</p>
                <h4>What I built</h4>
                <ul className="ticks">{c.built.map((b) => <li key={b}>{b}</li>)}</ul>
                <h4>Architecture</h4>
                <div className="arch">
                  {c.arch.map((col, k) => (
                    <div key={k} style={{ display: "contents" }}>
                      {k > 0 && <div className="aarr"><i>→</i></div>}
                      <div className="acol">{col.map(([t, s]) => <div className="abox" key={t}><b>{t}</b><span>{s}</span></div>)}</div>
                    </div>
                  ))}
                </div>
                <h4>The detail that matters</h4>
                <p className="note">{c.detail}</p>
                <h4>Stack</h4>
                <div className="chips">{c.stack.map((s) => <span key={s}>{s}</span>)}</div>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
