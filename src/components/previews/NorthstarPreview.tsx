"use client";
import { AnimatePresence, motion } from "motion/react";
import Frame from "./Frame";
import { typed, useLoop } from "./useLoop";

const D = [2400, 1700, 3600, 3800];
const SOURCES = [["leave-policy.pdf", "v2"], ["handbook.docx", "v3"], ["onboarding.pdf", "v1"]];
const Q1 = "How many unused leave days carry over?";
const A1 = "Up to 10 unused days carry over into the next calendar year.";
const Q2 = "What is the CEO's salary?";
const A2 = "That isn't in the connected documents, so I can't answer it.";
const ease = [0.2, 0.8, 0.2, 1] as const;

const Bubble = ({ me, children }: { me?: boolean; children: React.ReactNode }) => (
  <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ease, duration: 0.4 }}
    style={{ justifySelf: me ? "end" : "start", maxWidth: "86%", padding: "7px 10px", border: "1px solid var(--line)", background: me ? "rgba(51,85,255,.22)" : "var(--panel2)", color: "var(--ink)", display: "grid", gap: 6 }}>
    {children}
  </motion.div>
);

export default function NorthstarPreview() {
  const { ref, step, tick } = useLoop(D);
  return (
    <Frame title="northstar / ask" innerRef={ref}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,.8fr) minmax(0,2fr)", minHeight: 0 }}>
        <div className="hide-sm" style={{ borderRight: "1px solid var(--line)", padding: 12, display: "grid", alignContent: "start", gap: 8 }}>
          <span className="lbl">Connected sources</span>
          {SOURCES.map(([n, v], i) => {
            const hit = step >= 1 && step <= 2 && i < 2;
            return (
              <div key={n} style={{ padding: "6px 8px", border: `1px solid ${hit ? "var(--ice)" : "var(--line)"}`, background: hit ? "rgba(51,85,255,.14)" : "transparent", transition: "all .4s", display: "grid" }}>
                <span style={{ color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n}</span>
                <small>{v} · {hit ? "matched" : "indexed"}</small>
              </div>
            );
          })}
          <small style={{ marginTop: 6 }}>Memory · 2 facts</small>
        </div>
        <div style={{ padding: 12, display: "grid", alignContent: "end", gap: 8, overflow: "hidden" }}>
          <Bubble me>{step === 0 ? typed(Q1, tick, 1.6) || "▍" : Q1}</Bubble>
          <AnimatePresence mode="popLayout">
            {step === 1 && (
              <motion.div key="search" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                <small>Searching 3 sources</small>
                {["p.4 · 0.82", "§2.3 · 0.77", "p.11 · 0.41"].map((c, i) => (
                  <motion.span key={c} className="chip" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + i * 0.25 }}>{c}</motion.span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          {step >= 2 && (
            <Bubble>
              <span>{step === 2 ? typed(A1, tick, 2.4) : A1}</span>
              {(step > 2 || tick * 2.4 >= A1.length) && <span className="chip" style={{ justifySelf: "start" }}>leave-policy.pdf · v2 · p.4</span>}
            </Bubble>
          )}
          {step === 3 && <Bubble me>{Q2}</Bubble>}
          {step === 3 && tick > 8 && (
            <Bubble>
              <span>{typed(A2, tick - 8, 2.4)}</span>
              {(tick - 8) * 2.4 >= A2.length && <span className="chip" style={{ justifySelf: "start", color: "var(--dim)" }}>no source found · refused</span>}
            </Bubble>
          )}
        </div>
      </div>
    </Frame>
  );
}
