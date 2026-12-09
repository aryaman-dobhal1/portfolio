"use client";
import { AnimatePresence, motion } from "motion/react";
import Frame from "./Frame";
import { useLoop } from "./useLoop";

const D = [2600, 2800, 3800, 2400];
// Stress test: the same photo re-scored after the internet has had a go at it
const METRICS: [string, number][] = [["As examined", 0.994], ["Social-media JPEG", 0.987], ["Heavy compression", 0.712]];
const FLAGGED = new Set([1, 2, 3, 5, 6, 7, 8, 9, 10]);
const ease = [0.2, 0.8, 0.2, 1] as const;

export default function DeepScanPreview() {
  const { ref, step, tick } = useLoop(D);
  const done = step >= 2;
  const prog = step === 0 ? Math.min(100, tick * 4) : 100;
  const pass = Math.min(15, Math.floor(tick / 2)); // 16 occlusion positions across the step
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
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
                  <circle cx="90" cy="96" r="30" fill="url(#ds-heat)" style={{ mixBlendMode: "screen" }} />
                  {/* evidence contours, as drawn on the print */}
                  <g fill="none" stroke="#ff6b6b" strokeWidth="1.2">
                    <ellipse cx="90" cy="96" rx="30" ry="24" opacity=".5" />
                    <ellipse cx="90" cy="96" rx="19" ry="15" opacity=".75" />
                    <ellipse cx="90" cy="96" rx="9" ry="7" />
                  </g>
                  <motion.path d="M62 96c0-22 18-36 34-34s30 18 26 38-26 26-40 20-18-16-14-28" fill="none" stroke="#ff6b6b" strokeWidth="2" strokeLinecap="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: 0.5, ease }} />
                </motion.g>
              )}
            </AnimatePresence>
            {step >= 1 && <path d="M40 20h12M40 20v12M160 20h-12M160 20v12M40 140h12M40 140v-12M160 140h-12M160 140v-12" stroke="#a9bbff" strokeWidth="1.5" fill="none" />}
            {step === 1 && (
              <g>
                {/* the occlusion sweep: a blurred window visits 16 positions over a 5×5 grid */}
                <g stroke="rgba(169,187,255,.18)" strokeWidth=".6">
                  {[1, 2, 3, 4].map((k) => <path key={k} d={`M${40 + k * 24} 20v120M40 ${20 + k * 24}h120`} />)}
                </g>
                <rect x={40 + (pass % 4) * 24} y={20 + Math.floor(pass / 4) * 24} width="48" height="48" fill="rgba(169,187,255,.16)" stroke="var(--ice)" strokeWidth="1.5" style={{ transition: "x .25s, y .25s" }} />
              </g>
            )}
          </svg>
          <AnimatePresence>
            {step === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: "absolute", inset: 10, border: "1px dashed var(--line2)", background: "rgba(6,7,9,.82)", display: "grid", placeContent: "center", gap: 10, textAlign: "center", padding: 10 }}>
                <span style={{ color: "var(--ink)" }}>Drop a photo, paste a link or open live cam</span>
                <span className="chip" style={{ justifySelf: "center" }}>loading detector on device · {prog}%</span>
                <div className="meter" style={{ width: 160, justifySelf: "center" }}><i style={{ width: `${prog}%` }} /></div>
              </motion.div>
            )}
          </AnimatePresence>
          <small style={{ position: "absolute", left: 8, bottom: 6 }}>{step === 1 ? `occlusion pass ${pass + 1} / 16` : done ? "evidence map · 5×5" : "awaiting media"}</small>
        </div>

        {/* results */}
        <div style={{ display: "grid", alignContent: "start", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <svg viewBox="0 0 80 80" style={{ width: 64, height: 64, flex: "none" }}>
              <circle cx="40" cy="40" r="32" fill="none" stroke="var(--line2)" strokeWidth="5" />
              <motion.circle cx="40" cy="40" r="32" fill="none" stroke={done ? "#ff6b6b" : "var(--ice)"} strokeWidth="5" strokeLinecap="butt" transform="rotate(-90 40 40)"
                initial={false} animate={{ pathLength: done ? 0.994 : step === 1 ? 0.35 : 0 }} transition={{ duration: done ? 1.2 : 2.4, ease }} />
              <text x="40" y="45" textAnchor="middle" fill="var(--ink)" style={{ font: "500 15px var(--mono)" }}>{done ? "99.4" : "--"}</text>
            </svg>
            <div>
              <div className="lbl">AI score</div>
              <div style={{ color: done ? "#ff8a80" : "var(--ink)", fontWeight: 500 }}>{done ? "Made by AI" : step === 1 ? "Finding out why…" : "No media yet"}</div>
            </div>
          </div>
          <span className="lbl" style={{ marginTop: 2 }}>Stress test</span>
          {METRICS.map(([k, v], i) => (
            <div key={k} style={{ display: "grid", gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span className="lbl">{k}</span><small>{done ? (v * 100).toFixed(1) : ""}</small></div>
              <div className="meter"><motion.i initial={false} animate={{ width: done ? `${v * 100}%` : "0%" }} transition={{ duration: 1, delay: done ? 0.2 + i * 0.15 : 0, ease }} style={{ background: v > 0.6 ? "#ff6b6b" : "var(--ice)" }} /></div>
            </div>
          ))}
          <div className="hide-sm" style={{ display: "grid", gap: 4 }}>
            <span className="lbl">Video film strip · 12 frames</span>
            <div style={{ display: "flex", gap: 2, height: 18 }}>
              {Array.from({ length: 12 }, (_, i) => {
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
            ✓ Ran on this device · nothing uploaded
          </motion.div>
        )}
      </AnimatePresence>
    </Frame>
  );
}
