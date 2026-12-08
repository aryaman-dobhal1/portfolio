"use client";
import { AnimatePresence, motion } from "motion/react";
import Frame from "./Frame";
import { useLoop } from "./useLoop";

const D = [2600, 2800, 3800, 2400];
const METRICS: [string, number][] = [["Blending artifacts", 0.91], ["Face warping", 0.78], ["Temporal consistency", 0.34]];
const FLAGGED = new Set([5, 6, 7, 13, 14, 19, 20]);
const ease = [0.2, 0.8, 0.2, 1] as const;

export default function DeepScanPreview() {
  const { ref, step, tick } = useLoop(D);
  const done = step >= 2;
  const prog = step === 0 ? Math.min(100, tick * 4) : 100;
  return (
    <Frame title="deepscan / detect" innerRef={ref}>
      <div style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: 10, padding: 12 }}>
        {/* media */}
        <div style={{ position: "relative", border: "1px solid var(--line)", background: "radial-gradient(ellipse at 50% 40%, #111a3a, #07090d 70%)", overflow: "hidden" }}>
          <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id="ds-heat"><stop offset="0" stopColor="#ff5a4e" stopOpacity=".9" /><stop offset=".5" stopColor="#ffb347" stopOpacity=".45" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
            </defs>
            <g fill="none" stroke="#a9bbff" strokeWidth="1" opacity=".85">
              <ellipse cx="100" cy="88" rx="44" ry="56" />
              <path d="M58 78c4-30 22-44 42-44s38 14 42 44" opacity=".6" />
              <path d="M84 142l2 16M116 142l-2 16M26 200c10-30 40-42 74-42s64 12 74 42" />
              <ellipse cx="83" cy="84" rx="7" ry="3.5" /><ellipse cx="117" cy="84" rx="7" ry="3.5" />
              <path d="M74 75q9-5 18 0M108 75q9-5 18 0M100 88l-4 20 8 1M88 122q12 6 24 0" />
            </g>
            <AnimatePresence>
              {done && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} style={{ mixBlendMode: "screen" }}>
                  <circle cx="86" cy="100" r="24" fill="url(#ds-heat)" />
                  <circle cx="110" cy="122" r="18" fill="url(#ds-heat)" />
                  <circle cx="118" cy="86" r="12" fill="url(#ds-heat)" opacity=".6" />
                </motion.g>
              )}
            </AnimatePresence>
            {step >= 1 && <path d="M52 28h12M52 28v12M148 28h-12M148 28v12M52 152h12M52 152v-12M148 152h-12M148 152v-12" stroke="#a9bbff" strokeWidth="1.5" fill="none" />}
          </svg>
          {step === 1 && (
            <motion.div initial={{ top: "0%" }} animate={{ top: "100%" }} transition={{ duration: 1.3, repeat: 1, repeatType: "reverse", ease: "easeInOut" }}
              style={{ position: "absolute", left: 0, right: 0, height: 2, background: "var(--ice)", boxShadow: "0 0 18px 4px rgba(169,187,255,.5)" }} />
          )}
          <AnimatePresence>
            {step === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: "absolute", inset: 10, border: "1px dashed var(--line2)", background: "rgba(6,7,9,.82)", display: "grid", placeContent: "center", gap: 10, textAlign: "center", padding: 10 }}>
                <span style={{ color: "var(--ink)" }}>Drop a file, paste a URL or open live cam</span>
                <span className="chip" style={{ justifySelf: "center" }}>interview_clip.mp4 · {prog}%</span>
                <div className="meter" style={{ width: 160, justifySelf: "center" }}><i style={{ width: `${prog}%` }} /></div>
              </motion.div>
            )}
          </AnimatePresence>
          <small style={{ position: "absolute", left: 8, bottom: 6 }}>{step === 1 ? `analysing frame ${Math.min(96, 24 + tick * 3)} / 96` : done ? "Grad-CAM · frame 42" : "awaiting media"}</small>
        </div>

        {/* results */}
        <div style={{ display: "grid", alignContent: "start", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <svg viewBox="0 0 80 80" style={{ width: 64, height: 64, flex: "none" }}>
              <circle cx="40" cy="40" r="32" fill="none" stroke="var(--line2)" strokeWidth="5" />
              <motion.circle cx="40" cy="40" r="32" fill="none" stroke={done ? "#ff6b6b" : "var(--ice)"} strokeWidth="5" strokeLinecap="butt" transform="rotate(-90 40 40)"
                initial={false} animate={{ pathLength: done ? 0.87 : step === 1 ? 0.35 : 0 }} transition={{ duration: done ? 1.2 : 2.4, ease }} />
              <text x="40" y="45" textAnchor="middle" fill="var(--ink)" style={{ font: "500 15px var(--mono)" }}>{done ? "87%" : "--"}</text>
            </svg>
            <div>
              <div className="lbl">Verdict</div>
              <div style={{ color: done ? "#ff8a80" : "var(--ink)", fontWeight: 500 }}>{done ? "Likely manipulated" : step === 1 ? "Analysing…" : "No media yet"}</div>
            </div>
          </div>
          {METRICS.map(([k, v], i) => (
            <div key={k} style={{ display: "grid", gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span className="lbl">{k}</span><small>{done ? v.toFixed(2) : ""}</small></div>
              <div className="meter"><motion.i initial={false} animate={{ width: done ? `${v * 100}%` : "0%" }} transition={{ duration: 1, delay: done ? 0.2 + i * 0.15 : 0, ease }} style={{ background: v > 0.6 ? "#ff6b6b" : "var(--ice)" }} /></div>
            </div>
          ))}
          <div className="hide-sm" style={{ display: "grid", gap: 4 }}>
            <span className="lbl">Frame timeline</span>
            <div style={{ display: "flex", gap: 2, height: 18 }}>
              {Array.from({ length: 24 }, (_, i) => {
                const scanned = done || (step === 1 && i < tick * 0.8);
                const bad = done && FLAGGED.has(i);
                return <i key={i} style={{ flex: 1, background: bad ? "#ff6b6b" : scanned ? "var(--cobalt)" : "var(--line)", transition: "background .3s" }} />;
              })}
            </div>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {step === 3 && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ ease }}
            className="chip" style={{ position: "absolute", right: 12, bottom: 12, padding: "6px 10px", color: "var(--ok)", borderColor: "rgba(124,240,184,.4)", background: "rgba(12,30,22,.9)" }}>
            ✓ Forensic report exported · PDF
          </motion.div>
        )}
      </AnimatePresence>
    </Frame>
  );
}
