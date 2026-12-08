"use client";
import { motion } from "motion/react";
import Frame from "./Frame";
import { useLoop } from "./useLoop";

const WORD = "HELLO";
const D = [1400, 1400, 1400, 1400, 1400, 2400];
// finger curl per letter: thumb, index, middle, ring, pinky (0 = straight, 1 = curled)
const CURLS: number[][] = [[0.7, 0, 0, 1, 1], [0.9, 0.85, 0.85, 0.85, 0.85], [0, 0, 1, 1, 1], [0, 0, 1, 1, 1], [0.55, 0.6, 0.6, 0.6, 0.6]];
const CONF = [0.93, 0.88, 0.96, 0.95, 0.91];
const BASES = [[-0.5, -1.15], [-0.48, -0.15], [-0.14, -0.05], [0.2, -0.1], [0.5, -0.3]];
const DIRS = [[-0.85, 0.55], [-0.18, 1], [0, 1], [0.16, 1], [0.34, 0.94]];
const LENS = [[0.45, 0.38, 0.32], [0.6, 0.38, 0.28], [0.66, 0.42, 0.3], [0.6, 0.4, 0.28], [0.44, 0.3, 0.24]];
const BONES: [number, number][] = [];
for (let f = 0; f < 5; f++) { const b = 1 + f * 4; BONES.push([0, b], [b, b + 1], [b + 1, b + 2], [b + 2, b + 3]); }
BONES.push([5, 9], [9, 13], [13, 17]);

function pose(curls: number[]) {
  const to = (x: number, y: number) => [100 + x * 46, 112 - y * 46];
  const pts = [to(0.05, -1.55)];
  BASES.forEach(([bx, by], f) => {
    let x = bx, y = by;
    pts.push(to(x, y));
    let ang = Math.atan2(DIRS[f][1], DIRS[f][0]);
    const side = f === 0 ? -1 : 1, c = curls[f];
    LENS[f].forEach((len) => {
      ang += side * c * 1.05;
      const l = len * (1 - c * 0.3);
      x += Math.cos(ang) * l; y += Math.sin(ang) * l;
      pts.push(to(x, y));
    });
  });
  return pts;
}
const POSES = CURLS.map(pose);
const spring = { type: "spring", stiffness: 120, damping: 16 } as const;

export default function SignLearnPreview() {
  const { ref, step } = useLoop(D);
  const li = Math.min(step, 4);
  const p = POSES[li];
  return (
    <Frame title="sign-learn / predict" innerRef={ref}>
      <div style={{ position: "relative", background: "radial-gradient(ellipse at 50% 45%, #121a36, #07090d 75%)" }}>
        <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" style={{ position: "absolute", inset: "6% 0 14%", width: "100%", height: "80%" }}>
          <path d="M40 22h14M40 22v14M160 22h-14M160 22v14M40 190h14M40 190v-14M160 190h-14M160 190v-14" stroke="#a9bbff" fill="none" strokeWidth="1" />
          {BONES.map(([a, b], i) => (
            <motion.line key={i} stroke="#a9bbff" strokeWidth="1.4" strokeOpacity=".8" initial={false}
              animate={{ x1: p[a][0], y1: p[a][1], x2: p[b][0], y2: p[b][1] }} transition={spring} />
          ))}
          {p.map((q, i) => (
            <motion.circle key={i} r={i % 4 === 0 ? 3.2 : 2.6} fill="#3355ff" stroke="#dfe6ff" strokeWidth=".8" initial={false} animate={{ cx: q[0], cy: q[1] }} transition={spring} />
          ))}
        </svg>
        <div style={{ position: "absolute", left: 12, top: 12, display: "grid", gap: 6, padding: "8px 10px", border: "1px solid var(--line2)", background: "rgba(6,7,9,.75)", minWidth: 96 }}>
          <span className="lbl">Prediction</span>
          <motion.span key={li} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ font: "400 34px/1 var(--disp)", color: "var(--ink)" }}>{WORD[li]}</motion.span>
          <div className="meter"><motion.i initial={false} animate={{ width: `${CONF[li] * 100}%` }} transition={{ duration: 0.6 }} /></div>
          <small>confidence {CONF[li].toFixed(2)}</small>
        </div>
        <small className="hide-sm" style={{ position: "absolute", right: 12, top: 12 }}>21 landmarks · MediaPipe</small>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, display: "flex", justifyContent: "center", gap: 6 }}>
          {WORD.split("").map((ch, i) => (
            <span key={i} style={{ width: 28, height: 34, display: "grid", placeItems: "center", border: `1px solid ${i <= step ? "var(--ice)" : "var(--line)"}`, background: i === li && step < 5 ? "rgba(51,85,255,.25)" : "rgba(6,7,9,.6)", font: "400 18px var(--disp)", color: i <= step ? "var(--ink)" : "transparent", transition: "all .3s" }}>{ch}</span>
          ))}
        </div>
      </div>
    </Frame>
  );
}
