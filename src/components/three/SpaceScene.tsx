"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/gsap";
import { STAGE_COLORS, type Hit, type Space } from "@/lib/space";
import { cases } from "@/data/content";
import { AdaptiveDpr, useSceneLoop } from "./perf";

export type Focus = { hover: number; pin: number; query: { pos: [number, number, number]; hits: Hit[]; id: number } | null };
type Props = {
  space: Space;
  focus: RefObject<Focus>;
  entry: RefObject<number>;
  labels: RefObject<(HTMLSpanElement | null)[]>;
  qLabel: RefObject<HTMLSpanElement | null>;
  onHover: (i: number) => void;
  onPick: (i: number) => void;
};

const SIZE = { project: 1.35, method: 0.8, tool: 0.7, lang: 0.6 } as const;
const accent = Object.fromEntries(cases.map((c) => [c.id, c.accent]));

const nodeVert = /* glsl */ `
attribute float aSize; attribute float aHl; attribute float aDelay; attribute float aPh; attribute vec3 aCol;
uniform float uT; uniform float uIn; uniform float uS; uniform float uDim;
varying vec3 vCol; varying float vA;
void main(){
  float k = clamp((uIn - aDelay) / .8, 0., 1.); k = 1. - pow(1. - k, 4.);
  vec4 mv = modelViewMatrix * vec4(position * k, 1.);
  gl_PointSize = uS * aSize * (1. + aHl * .9 + sin(uT * 2. + aPh) * .07) / -mv.z;
  gl_Position = projectionMatrix * mv;
  vCol = aCol; vA = k * mix(1., .28 + aHl * .72, uDim);
}`;
const nodeFrag = /* glsl */ `
varying vec3 vCol; varying float vA;
void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard;
  float core = smoothstep(.2, .1, d), halo = smoothstep(.5, .0, d);
  gl_FragColor = vec4(mix(vCol, vec3(1.), core * .6), (core + halo * .45) * vA); }`;

const lineVert = /* glsl */ `
attribute float aA; attribute vec3 aCol; uniform float uIn; uniform float uDim; varying float vA; varying vec3 vCol;
void main(){ float k = clamp(uIn - 1., 0., 1.); vA = aA * k * (1. - uDim * .75); vCol = aCol; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const lineFrag = /* glsl */ `varying float vA; varying vec3 vCol; void main(){ gl_FragColor = vec4(vCol, vA); }`;

const flowVert = /* glsl */ `
attribute float aT; attribute float aS; varying float vT; varying float vS;
void main(){ vT = aT; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const flowFrag = /* glsl */ `
uniform float uT; uniform float uOn; varying float vT; varying float vS;
void main(){ float band = smoothstep(.0, .12, fract(vT - uT * .7)) * smoothstep(.3, .12, fract(vT - uT * .7));
  float a = (.25 + vS * .6 + band * .9) * uOn; gl_FragColor = vec4(mix(vec3(.66,.73,1.), vec3(1.), band), a); }`;

const dustVert = /* glsl */ `
attribute vec3 aCol; attribute float aPh; uniform float uT; uniform float uIn; uniform float uS; varying vec3 vCol; varying float vA;
void main(){ vec3 p = position + vec3(sin(uT * .3 + aPh), cos(uT * .25 + aPh * 1.3), sin(uT * .2 + aPh * .7)) * .06;
  float k = clamp(uIn - .4, 0., 1.);
  vec4 mv = modelViewMatrix * vec4(p * (.2 + .8 * k), 1.); gl_PointSize = uS / -mv.z; gl_Position = projectionMatrix * mv; vCol = aCol; vA = k * .5; }`;
const dustFrag = /* glsl */ `varying vec3 vCol; varying float vA; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vCol, smoothstep(.5, 0., d) * vA); }`;

function World(props: Props) {
  const live = useRef(props); live.current = props;
  const { gl, camera, size } = useThree();
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const { space } = props;
  const N = space.nodes.length;

  const res = useMemo(() => {
    const col = (i: number) => new THREE.Color(space.nodes[i].case ? accent[space.nodes[i].case!] : STAGE_COLORS[space.nodes[i].cat]);
    // nodes
    const pos = new Float32Array(N * 3), cl = new Float32Array(N * 3), sz = new Float32Array(N), hl = new Float32Array(N), dl = new Float32Array(N), ph = new Float32Array(N);
    space.nodes.forEach((n, i) => {
      pos.set(n.p, i * 3); col(i).toArray(cl, i * 3); sz[i] = SIZE[n.kind];
      dl[i] = (Math.hypot(...n.p) / 4) * 0.7 + Math.random() * 0.15; ph[i] = Math.random() * 6.28;
    });
    const ng = new THREE.BufferGeometry();
    ng.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    ng.setAttribute("aCol", new THREE.BufferAttribute(cl, 3));
    ng.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
    ng.setAttribute("aHl", new THREE.BufferAttribute(hl, 1));
    ng.setAttribute("aDelay", new THREE.BufferAttribute(dl, 1));
    ng.setAttribute("aPh", new THREE.BufferAttribute(ph, 1));
    const nm = new THREE.ShaderMaterial({ vertexShader: nodeVert, fragmentShader: nodeFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uIn: { value: 0 }, uS: { value: 70 }, uDim: { value: 0 } } });
    // base graph: each node to its two closest, deduplicated
    const seen = new Set<string>(), lp: number[] = [], la: number[] = [], lc: number[] = [];
    space.nodes.forEach((n, i) => n.nn.slice(0, 2).forEach(([j, s]) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`; if (seen.has(key)) return; seen.add(key);
      lp.push(...n.p, ...space.nodes[j].p);
      const a = Math.max(0.05, (s - 0.2) * 0.55); la.push(a, a);
      const c1 = col(i), c2 = col(j); lc.push(c1.r, c1.g, c1.b, c2.r, c2.g, c2.b);
    }));
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
    lg.setAttribute("aA", new THREE.Float32BufferAttribute(la, 1));
    lg.setAttribute("aCol", new THREE.Float32BufferAttribute(lc, 3));
    const lm = new THREE.ShaderMaterial({ vertexShader: lineVert, fragmentShader: lineFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uIn: { value: 0 }, uDim: { value: 0 } } });
    // neighbour links for whatever is in focus (rebuilt on focus change)
    const fg = new THREE.BufferGeometry();
    fg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(7 * 2 * 3), 3));
    fg.setAttribute("aT", new THREE.BufferAttribute(new Float32Array(14), 1));
    fg.setAttribute("aS", new THREE.BufferAttribute(new Float32Array(14), 1));
    fg.setDrawRange(0, 0);
    const fm = new THREE.ShaderMaterial({ vertexShader: flowVert, fragmentShader: flowFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uOn: { value: 0 } } });
    // dust nebula around every node, coloured by its stage
    const D = window.innerWidth < 700 ? 1200 : 2600, dp = new Float32Array(D * 3), dc = new Float32Array(D * 3), dph = new Float32Array(D);
    const g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 0.7;
    for (let k = 0; k < D; k++) {
      const i = k % N, p = space.nodes[i].p;
      dp[k * 3] = p[0] + g(); dp[k * 3 + 1] = p[1] + g(); dp[k * 3 + 2] = p[2] + g();
      new THREE.Color(STAGE_COLORS[space.nodes[i].cat]).toArray(dc, k * 3); dph[k] = Math.random() * 6.28;
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    dg.setAttribute("aCol", new THREE.BufferAttribute(dc, 3));
    dg.setAttribute("aPh", new THREE.BufferAttribute(dph, 1));
    const dm = new THREE.ShaderMaterial({ vertexShader: dustVert, fragmentShader: dustFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uIn: { value: 0 }, uS: { value: 8 } } });
    return { ng, nm, lg, lm, fg, fm, dg, dm };
  }, [space, N]);
  useEffect(() => () => { Object.values(res).forEach((r) => (r as { dispose: () => void }).dispose()); }, [res]);

  const outer = useRef<THREE.Group>(null), inner = useRef<THREE.Group>(null), qMesh = useRef<THREE.Mesh>(null), qRing = useRef<THREE.Mesh>(null);
  const st = useMemo(() => ({
    t: 0, ry: 0.6, rx: 0.25, vy: 0, vx: 0, py: 0, px: 0, drag: false, moved: 0, lx: 0, ly: 0, key: "", hl: new Float32Array(N), hlT: new Float32Array(N),
    scr: new Float32Array(N * 2), depth: new Float32Array(N), v: new THREE.Vector3(), off: new THREE.Vector3(), offT: new THREE.Vector3(), camZ: 11, qp: new THREE.Vector3(), lastLab: new Float32Array(N).fill(-1),
  }), [N]);

  // Drag to orbit (with inertia); hover picks the nearest node on screen; click pins it.
  useEffect(() => {
    const el = gl.domElement;
    const pick = (x: number, y: number) => {
      let best = -1, bd = 26 * 26;
      for (let i = 0; i < N; i++) { const dx = st.scr[i * 2] - x, dy = st.scr[i * 2 + 1] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
      return best;
    };
    const down = (e: PointerEvent) => { st.drag = true; st.moved = 0; st.lx = e.clientX; st.ly = e.clientY; };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (st.drag) {
        const dx = e.clientX - st.lx, dy = e.clientY - st.ly; st.moved += Math.abs(dx) + Math.abs(dy);
        st.py += dx * 0.006; st.px += dy * 0.004; st.lx = e.clientX; st.ly = e.clientY;
      }
      const i = st.moved > 6 ? -1 : pick(e.clientX - r.left, e.clientY - r.top);
      if (i !== live.current.focus.current!.hover) live.current.onHover(i);
      el.style.cursor = i >= 0 ? "pointer" : st.drag ? "grabbing" : "grab";
    };
    const up = (e: PointerEvent) => {
      if (st.drag && st.moved < 6) { const r = el.getBoundingClientRect(); live.current.onPick(pick(e.clientX - r.left, e.clientY - r.top)); }
      st.drag = false;
    };
    const leave = () => { st.drag = false; if (live.current.focus.current!.hover !== -1) live.current.onHover(-1); };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); window.addEventListener("pointerup", up); el.addEventListener("pointerleave", leave);
    el.style.touchAction = "pan-y"; el.style.cursor = "grab";
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); el.removeEventListener("pointerleave", leave); };
  }, [gl, N, st]);

  useFrame((_, delta) => {
    const P = live.current, F = P.focus.current!, o = outer.current, n = inner.current;
    if (!o || !n) return;
    const dt = Math.min(delta, 0.05);
    if (!reduced) st.t += dt;
    const uIn = reduced ? 3 : (P.entry.current ?? 0) * 3;
    res.nm.uniforms.uT.value = st.t; res.nm.uniforms.uIn.value = uIn; res.nm.uniforms.uS.value = 70 * gl.getPixelRatio() * Math.min(1.2, size.height / 700);
    res.lm.uniforms.uIn.value = uIn; res.dm.uniforms.uT.value = st.t; res.dm.uniforms.uIn.value = uIn; res.dm.uniforms.uS.value = 10 * gl.getPixelRatio();
    res.fm.uniforms.uT.value = st.t;

    // What's in focus: a hovered/pinned node, else the live query.
    const act = F.hover >= 0 ? F.hover : F.pin;
    const q = act < 0 ? F.query : null;
    const key = `${act}|${q?.id ?? -1}`;
    if (key !== st.key) {
      st.key = key; st.hlT.fill(0);
      const fp = res.fg.attributes.position as THREE.BufferAttribute, ft = res.fg.attributes.aT as THREE.BufferAttribute, fs = res.fg.attributes.aS as THREE.BufferAttribute;
      let seg = 0;
      const link = (a: number[], b: number[], s: number) => { fp.setXYZ(seg * 2, a[0], a[1], a[2]); fp.setXYZ(seg * 2 + 1, b[0], b[1], b[2]); ft.setX(seg * 2, 0); ft.setX(seg * 2 + 1, 1); fs.setX(seg * 2, s); fs.setX(seg * 2 + 1, s); seg++; };
      if (act >= 0) {
        st.hlT[act] = 1;
        P.space.nodes[act].nn.slice(0, 5).forEach(([j, s]) => { st.hlT[j] = 0.75; link(P.space.nodes[act].p, P.space.nodes[j].p, s); });
        st.offT.set(...P.space.nodes[act].p).multiplyScalar(-0.45);
      } else if (q) {
        q.hits.slice(0, 5).forEach((h) => { st.hlT[h.i] = h === q.hits[0] ? 1 : 0.75; link(q.pos, P.space.nodes[h.i].p, h.s); });
        st.offT.set(...q.pos).multiplyScalar(-0.45);
      } else st.offT.set(0, 0, 0);
      fp.needsUpdate = ft.needsUpdate = fs.needsUpdate = true;
      res.fg.setDrawRange(0, seg * 2);
    }
    const focused = act >= 0 || !!q;
    res.nm.uniforms.uDim.value += ((focused ? 1 : 0) - res.nm.uniforms.uDim.value) * 0.12;
    res.lm.uniforms.uDim.value = res.nm.uniforms.uDim.value;
    res.fm.uniforms.uOn.value += ((focused ? 1 : 0) - res.fm.uniforms.uOn.value) * 0.15;
    const ha = res.ng.attributes.aHl as THREE.BufferAttribute;
    for (let i = 0; i < N; i++) st.hl[i] += (st.hlT[i] - st.hl[i]) * 0.15;
    ha.array.set(st.hl); ha.needsUpdate = true;

    // Orbit: inertia from drags, a slow drift when idle; the focus slides toward centre and the camera leans in.
    if (st.drag) { st.vy = st.py; st.vx = st.px; } else { st.vy *= 0.94; st.vx *= 0.88; }
    st.py = st.px = 0;
    st.ry += st.vy + (reduced || focused || st.drag ? 0 : dt * 0.07);
    st.rx = THREE.MathUtils.clamp(st.rx + st.vx, -0.7, 0.9);
    o.rotation.set(st.rx, st.ry, 0);
    st.off.lerp(st.offT, 0.06); n.position.copy(st.off);
    st.camZ += ((focused ? 9 : 11) - st.camZ) * 0.04;
    camera.position.z = st.camZ;

    if (qMesh.current && qRing.current) {
      const on = !!F.query;
      qMesh.current.visible = qRing.current.visible = on;
      if (on) {
        st.qp.set(...F.query!.pos); qMesh.current.position.copy(st.qp); qRing.current.position.copy(st.qp);
        qRing.current.quaternion.copy(camera.quaternion); const s = 1 + ((st.t * 0.9) % 1) * 2.5; qRing.current.scale.setScalar(s);
        (qRing.current.material as THREE.MeshBasicMaterial).opacity = 1 - (s - 1) / 2.5;
      }
    }

    // Project every node to screen for picking and to place its HTML label.
    o.updateMatrixWorld();
    const labels = P.labels.current ?? [], k = uIn >= 1.2 ? 1 : 0;
    for (let i = 0; i < N; i++) {
      st.v.set(...P.space.nodes[i].p).applyMatrix4(n.matrixWorld).project(camera);
      const x = ((st.v.x + 1) / 2) * size.width, y = ((1 - st.v.y) / 2) * size.height;
      st.scr[i * 2] = x; st.scr[i * 2 + 1] = y;
      const lb = labels[i]; if (!lb) continue;
      const depth = 1 - THREE.MathUtils.clamp((st.v.z - 0.9) * 12, 0, 1);
      const proj = P.space.nodes[i].kind === "project";
      const base = proj ? 0.95 : 0.25 + depth * 0.45;
      const op = Math.round(k * (focused ? (st.hlT[i] > 0 ? 1 : 0.08) : base) * 20) / 20;
      lb.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (st.lastLab[i] !== op) { st.lastLab[i] = op; lb.style.opacity = String(op); lb.classList.toggle("on", st.hlT[i] > 0); }
    }
    const ql = P.qLabel.current;
    if (ql) {
      if (F.query) { st.v.copy(st.qp).applyMatrix4(n.matrixWorld).project(camera); ql.style.opacity = act < 0 ? "1" : "0.2"; ql.style.transform = `translate3d(${(((st.v.x + 1) / 2) * size.width).toFixed(1)}px, ${(((1 - st.v.y) / 2) * size.height).toFixed(1)}px, 0)`; }
      else ql.style.opacity = "0";
    }
  });

  return (
    <group ref={outer}>
      <group ref={inner}>
        <points geometry={res.dg} material={res.dm} frustumCulled={false} />
        <lineSegments geometry={res.lg} material={res.lm} frustumCulled={false} />
        <lineSegments geometry={res.fg} material={res.fm} frustumCulled={false} />
        <points geometry={res.ng} material={res.nm} frustumCulled={false} />
        <mesh ref={qMesh} visible={false}><sphereGeometry args={[0.07, 16, 16]} /><meshBasicMaterial color="#ffffff" /></mesh>
        <mesh ref={qRing} visible={false}><ringGeometry args={[0.12, 0.14, 40]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>
      </group>
    </group>
  );
}

export default function SpaceScene(props: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} style={{ position: "absolute", inset: 0 }}>
      <Canvas frameloop={useSceneLoop(visible)} dpr={[1, 1.5]} camera={{ position: [0, 0, 11], fov: 38 }} gl={{ antialias: true, alpha: true }}>
        <AdaptiveDpr />
        <World {...props} />
      </Canvas>
    </div>
  );
}
