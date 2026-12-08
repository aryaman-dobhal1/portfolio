import type { ShapeKey } from "@/data/content";

type V3 = [number, number, number];
const R = Math.random;
const TAU = Math.PI * 2;

const sph = (): V3 => {
  const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u);
  return [s * Math.cos(a), u, s * Math.sin(a)];
};
const tilt = ([x, y, z]: V3, ax: number, az: number): V3 => {
  const c = Math.cos(ax), s = Math.sin(ax);
  [y, z] = [y * c - z * s, y * s + z * c];
  const c2 = Math.cos(az), s2 = Math.sin(az);
  [x, y] = [x * c2 - y * s2, x * s2 + y * c2];
  return [x, y, z];
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const blob = (c: V3, r: number): V3 => { const d = sph(), k = r * Math.cbrt(R()); return [c[0] + d[0] * k, c[1] + d[1] * k, c[2] + d[2] * k]; };
const bracket = (w: number, h: number, len: number): V3 => {
  const cx = R() < 0.5 ? -1 : 1, cy = R() < 0.5 ? -1 : 1, horiz = R() < 0.5, k = R() * len;
  return [cx * (w - (horiz ? k : 0)), cy * (h - (horiz ? 0 : k)), 0];
};

function build(n: number, fn: (f: number) => V3) {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const p = fn(i / n);
    a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2];
  }
  return a;
}

/** 21 MediaPipe-style hand landmarks for an open hand, in world units. */
function handLandmarks(): V3[] {
  const wrist: V3 = [0.05, -1.55, 0];
  const bases: V3[] = [[-0.5, -1.15, 0.1], [-0.48, -0.15, 0], [-0.14, -0.05, 0], [0.2, -0.1, 0], [0.5, -0.3, 0]];
  const dirs: [number, number][] = [[-0.85, 0.55], [-0.18, 1], [0, 1], [0.16, 1], [0.34, 0.94]];
  const lens = [[0.45, 0.38, 0.32], [0.6, 0.38, 0.28], [0.66, 0.42, 0.3], [0.6, 0.4, 0.28], [0.44, 0.3, 0.24]];
  const pts: V3[] = [wrist];
  bases.forEach((b, f) => {
    let p = b; pts.push(p);
    const [dx, dy] = dirs[f], l = Math.hypot(dx, dy);
    lens[f].forEach((len, j) => {
      p = [p[0] + (dx / l) * len, p[1] + (dy / l) * len, p[2] + 0.04 * (j + 1)];
      pts.push(p);
    });
  });
  return pts; // 1 wrist + 5 * 4
}

export function buildShapes(n: number): Record<ShapeKey, Float32Array> {
  const core = build(n, (f) => {
    if (f < 0.7) { const d = sph(), r = 1.55 + (R() - 0.5) * 0.22; return [d[0] * r, d[1] * r, d[2] * r]; }
    if (f < 0.78) return blob([0, 0, 0], 1.2);
    const a = R() * TAU, r = 2.4 + (R() - 0.5) * 0.06;
    return tilt([Math.cos(a) * r, 0, Math.sin(a) * r], 1.2, 0.35);
  });

  const scan = build(n, (f) => {
    if (f < 0.7) {
      let x: number, y: number;
      do { x = R() * 2 - 1; y = R() * 2 - 1; } while (x * x + y * y > 1);
      const eye = Math.exp(-((Math.abs(x) - 0.36) ** 2 + (y - 0.22) ** 2) / 0.012);
      if (eye > 0.5 && R() < 0.75) { x *= 0.2; y = -0.95; }
      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)) * 0.8 + 0.38 * Math.exp(-(x * x) / 0.02 - (y + 0.02) ** 2 / 0.08) - 0.22 * eye;
      return [x * 1.1, y * 1.45, z];
    }
    if (f < 0.8) {
      const q = R(), a = R() * TAU;
      if (q < 0.45) { const sx = q < 0.225 ? -1 : 1; return [sx * 0.4 + Math.cos(a) * 0.17, 0.3 + Math.sin(a) * 0.08, 0.62]; }
      if (q < 0.7) { const u = R() * 2 - 1; return [u * 0.32, -0.55 - 0.025 * (1 - u * u), 0.66]; }
      if (q < 0.85) { const u = R(); return [0.03 + u * 0.07, 0.22 - u * 0.42, 0.8 + u * 0.25]; }
      const sx = R() < 0.5 ? -1 : 1, u = R();
      return [sx * (0.22 + u * 0.32), 0.52 + Math.sin(u * Math.PI) * 0.06, 0.6];
    }
    if (f < 0.88) { const row = Math.floor(R() * 13); return [(R() - 0.5) * 3.2, -1.65 + row * 0.275, -0.2]; }
    return bracket(1.6, 1.95, 0.5);
  });

  const nodes: V3[] = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * TAU;
    return [Math.cos(a) * (2 + R() * 0.5), Math.sin(a) * (1.3 + R() * 0.5), (R() - 0.5) * 1.4];
  });
  const north = build(n, (f) => {
    if (f < 0.45) {
      const a = R() * TAU, rm = 0.32 + 1.3 * Math.abs(Math.cos(2 * a)) ** 8, s = Math.sqrt(R()) * rm;
      return [Math.cos(a) * s, Math.sin(a) * s, (R() - 0.5) * 0.18 * (1 - s / rm)];
    }
    if (f < 0.8) return lerp3([0, 0, 0], nodes[(R() * 10) | 0], R());
    if (f < 0.88) { const i = (R() * 10) | 0; return lerp3(nodes[i], nodes[(i + 1) % 10], R()); }
    return blob(nodes[(R() * 10) | 0], 0.09);
  });

  const luna = build(n, (f) => {
    if (f < 0.66) {
      let p: V3;
      do { const d = sph(), r = 1.3 * Math.cbrt(0.55 + R() * 0.45); p = [d[0] * r, d[1] * r, d[2] * r]; }
      while ((p[0] - 0.55) ** 2 + (p[1] - 0.3) ** 2 < 1.0);
      return p;
    }
    if (f < 0.92) { const a = R() * TAU, r = 2.25 + (R() - 0.5) * 0.05; return tilt([Math.cos(a) * r, 0, Math.sin(a) * r], 1.25, -0.3); }
    return blob(tilt([2.25, 0, 0], 1.25, -0.3), 0.09);
  });

  const lm = handLandmarks();
  const bones: [number, number][] = [];
  for (let f = 0; f < 5; f++) {
    const b = 1 + f * 4;
    bones.push([0, b], [b, b + 1], [b + 1, b + 2], [b + 2, b + 3]);
  }
  bones.push([2, 5], [5, 9], [9, 13], [13, 17]);
  const palm: [V3, V3, V3][] = [[lm[0], lm[1], lm[5]], [lm[0], lm[5], lm[17]], [lm[5], lm[9], lm[17]], [lm[9], lm[13], lm[17]]];
  const hand = build(n, (f) => {
    if (f < 0.42) { const [a, b] = bones[(R() * bones.length) | 0]; const p = lerp3(lm[a], lm[b], R()); return [p[0] + (R() - 0.5) * 0.04, p[1] + (R() - 0.5) * 0.04, p[2]]; }
    if (f < 0.62) return blob(lm[(R() * 21) | 0], 0.07);
    if (f < 0.84) {
      const [a, b, c] = palm[(R() * palm.length) | 0];
      let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      return [a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v, (R() - 0.5) * 0.12];
    }
    return bracket(1.7, 2.05, 0.5);
  });

  return { core, scan, north, luna, hand };
}

/** Index of a particle on the right-hand edge of a shape, for the callout line to point at. */
export function anchorIndex(a: Float32Array) {
  let best = 0, bv = -Infinity;
  for (let i = 0; i < a.length / 3; i += 7) {
    const v = a[i * 3] * 0.9 + a[i * 3 + 1] * 0.45 + a[i * 3 + 2] * 0.2;
    if (v > bv) { bv = v; best = i; }
  }
  return best;
}
