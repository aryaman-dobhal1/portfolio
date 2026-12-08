"use client";
import { motion } from "motion/react";
import Frame from "./Frame";
import { typed, useLoop } from "./useLoop";

const D = [2200, 1900, 3200, 2600];
const CMD = "open vs code and check my cpu";
const REPLY = "VS Code is open. CPU is at 23%, memory at 61%.";
const NEON = "#ff4fd8";

export default function LunaPreview() {
  const { ref, step, tick } = useLoop(D);
  const speaking = step === 2;
  return (
    <Frame title="luna · local" innerRef={ref}>
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "minmax(0,.8fr) minmax(0,1.6fr)", background: "linear-gradient(#0c0720, #07090d 75%)", overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", left: "-20%", right: "-20%", bottom: 0, height: "45%", backgroundImage: `linear-gradient(${NEON}33 1px, transparent 1px), linear-gradient(90deg, ${NEON}33 1px, transparent 1px)`, backgroundSize: "28px 28px", transform: "perspective(240px) rotateX(60deg)", transformOrigin: "bottom", maskImage: "linear-gradient(transparent, #000)" }} />
        <div style={{ position: "relative", display: "grid", placeItems: "center" }}>
          <motion.div animate={{ scale: speaking ? [1, 1.12, 0.96, 1.08, 1] : [1, 1.04, 1] }} transition={{ duration: speaking ? 1.1 : 3, repeat: Infinity, ease: "easeInOut" }}
            style={{ width: "58%", aspectRatio: "1", borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #fff 0, ${NEON} 18%, #3355ff 55%, transparent 72%)`, boxShadow: `0 0 40px ${NEON}88, 0 0 90px #3355ff55` }} />
          <small style={{ position: "absolute", bottom: 10, color: NEON }}>{step === 0 ? "listening" : step === 1 ? "running skills" : speaking ? "speaking" : "idle"}</small>
        </div>
        <div style={{ position: "relative", padding: 12, display: "grid", alignContent: "end", gap: 8, font: "11.5px/1.5 var(--mono)" }}>
          <div style={{ color: "var(--ink)" }}><span style={{ color: NEON }}>you › </span>{step === 0 ? typed(CMD, tick, 1.4) + "▍" : CMD}</div>
          {step >= 1 && (
            <div style={{ display: "grid", gap: 3 }}>
              {["open_app('code')", "system_stats()"].map((s, i) => (
                <motion.div key={s} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.5 }} style={{ color: "var(--dim)" }}>
                  ◆ skill · {s} {(step > 1 || tick > 6 + i * 6) && <span style={{ color: "var(--ok)" }}>✓</span>}
                </motion.div>
              ))}
            </div>
          )}
          {step >= 2 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ display: "grid", gap: 6, border: `1px solid ${NEON}55`, padding: "8px 10px", background: "rgba(20,8,40,.7)" }}>
              {[["CPU", 23], ["RAM", 61]].map(([k, v]) => (
                <div key={k} style={{ display: "grid", gridTemplateColumns: "3em 1fr 3em", alignItems: "center", gap: 8 }}>
                  <span>{k}</span>
                  <div className="meter"><motion.i initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.9 }} style={{ background: NEON }} /></div>
                  <span style={{ textAlign: "right" }}>{v}%</span>
                </div>
              ))}
              <div style={{ color: "var(--ink)", fontFamily: "var(--sans)" }}><span style={{ color: NEON, fontFamily: "var(--mono)" }}>luna › </span>{step === 2 ? typed(REPLY, tick, 2) : REPLY}</div>
            </motion.div>
          )}
          {step === 3 && (
            <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="chip" style={{ justifySelf: "start", color: NEON, borderColor: `${NEON}66`, background: `${NEON}14` }}>
              saved to memory · prefers VS Code
            </motion.span>
          )}
        </div>
      </div>
    </Frame>
  );
}
