"use client";
/* The embedding space: data built offline by scripts/embed-space.mjs, plus a live query path
   that runs the same MiniLM model in the visitor's browser. Nothing they type leaves the device. */

export type SpaceNode = { id: string; label: string; kind: "project" | "method" | "tool" | "lang"; case: string | null; cat: number; p: [number, number, number]; nn: [number, number][] };
export type Space = { model: string; dim: number; stages: string[]; mean: number[]; comps: number[][]; scale: number[]; nodes: SpaceNode[]; unit: Float32Array[] };
export type Hit = { i: number; s: number };

let spaceP: Promise<Space> | null = null;
export function loadSpace() {
  spaceP ??= fetch("/space.json").then((r) => r.json()).then((j) => {
    const bytes = Uint8Array.from(atob(j.vecs), (c) => c.charCodeAt(0));
    const i8 = new Int8Array(bytes.buffer);
    const unit: Float32Array[] = [];
    for (let k = 0; k < j.nodes.length; k++) {
      const v = new Float32Array(j.dim);
      let n = 0;
      for (let d = 0; d < j.dim; d++) { v[d] = i8[k * j.dim + d] / 127; n += v[d] * v[d]; }
      n = Math.sqrt(n);
      for (let d = 0; d < j.dim; d++) v[d] /= n;
      unit.push(v);
    }
    return { ...j, unit } as Space;
  });
  return spaceP;
}

const CDN = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm";
type Extractor = (t: string, o: { pooling: string; normalize: boolean }) => Promise<{ data: Float32Array }>;
let modelP: Promise<Extractor> | null = null;

/** Loads MiniLM once (≈23 MB, cached by the browser). onProgress gets 0..1. */
export function loadModel(onProgress?: (p: number) => void) {
  modelP ??= (async () => {
    const url = CDN;
    const T = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url);
    const files: Record<string, [number, number]> = {};
    return T.pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
      dtype: "q8",
      progress_callback: (e: { status: string; file?: string; loaded?: number; total?: number }) => {
        if (e.status === "progress" && e.file && e.total) {
          files[e.file] = [e.loaded ?? 0, e.total];
          const v = Object.values(files), l = v.reduce((s, x) => s + x[0], 0), t = v.reduce((s, x) => s + x[1], 0);
          onProgress?.(t ? l / t : 0);
        }
      },
    }) as Promise<Extractor>;
  })();
  modelP.catch(() => { modelP = null; });
  return modelP;
}

/** Embeds the query, ranks every node by cosine similarity, and projects the query into the 3D layout. */
export async function query(space: Space, text: string) {
  const ext = await loadModel();
  const { data } = await ext(text, { pooling: "mean", normalize: true });
  const hits: Hit[] = space.unit.map((v, i) => { let s = 0; for (let d = 0; d < space.dim; d++) s += v[d] * data[d]; return { i, s }; }).sort((a, b) => b.s - a.s);
  const p = space.comps.map((c, k) => { let s = 0; for (let d = 0; d < space.dim; d++) s += c[d] * (data[d] - space.mean[d]); return s * space.scale[k]; }) as [number, number, number];
  // The relaxed layout drifted slightly from pure PCA; nudge toward the best matches so the point lands among them.
  const top = hits.slice(0, 3), w = top.reduce((s, h) => s + h.s, 0) || 1;
  const anchor = [0, 1, 2].map((k) => top.reduce((s, h) => s + space.nodes[h.i].p[k] * h.s, 0) / w);
  const pos = p.map((x, k) => x * 0.55 + anchor[k] * 0.45) as [number, number, number];
  return { hits: hits.slice(0, 6), pos };
}

export const STAGE_COLORS = ["#46d7ff", "#7d95ff", "#c38cff", "#ffb547"];
