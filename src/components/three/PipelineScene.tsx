"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/gsap";
import { AdaptiveDpr, useSceneLoop } from "./perf";

type Props = {
  /** 0..1 through the pinned section */
  progress: RefObject<number>;
  /** active step, -1 for none */
  step: RefObject<number>;
  hover: RefObject<number>;
  tagRef: RefObject<HTMLDivElement | null>;
  svgRef: RefObject<SVGSVGElement | null>;
  wrapRef: RefObject<HTMLElement | null>;
};

const W = 3, H = 2.2, N = 4;

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* Surface art for each layer, drawn once to a canvas. Top to bottom: product, language, vision, data. */
function surface(kind: number) {
  const c = document.createElement("canvas"); c.width = 600; c.height = 440;
  const x = c.getContext("2d")!;
  let seed = 7 + kind * 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const g = x.createLinearGradient(0, 0, 600, 440);
  g.addColorStop(0, "#0d1a6b"); g.addColorStop(1, "#060c3a");
  x.fillStyle = g; x.fillRect(0, 0, 600, 440);
  x.strokeStyle = "rgba(169,187,255,.16)"; x.lineWidth = 1;
  for (let i = 0; i <= 600; i += 30) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 440); x.stroke(); }
  for (let i = 0; i <= 440; i += 30) { x.beginPath(); x.moveTo(0, i); x.lineTo(600, i); x.stroke(); }
  const ice = "#cfdcff", cob = "#5b78ff";
  x.lineWidth = 2;
  if (kind === 0) { // product: an app window with a chart
    x.strokeStyle = ice; x.strokeRect(70, 60, 460, 320);
    x.fillStyle = "rgba(91,120,255,.45)"; x.fillRect(70, 60, 460, 34);
    x.fillStyle = ice; [0, 1, 2].forEach((i) => { x.beginPath(); x.arc(90 + i * 16, 77, 4, 0, 7); x.fill(); });
    x.fillStyle = "rgba(169,187,255,.25)"; x.fillRect(86, 110, 110, 254);
    for (let i = 0; i < 6; i++) { x.fillStyle = i === 1 ? cob : "rgba(207,220,255,.5)"; x.fillRect(98, 126 + i * 34, 80, 12); }
    x.strokeStyle = ice; x.beginPath();
    for (let i = 0; i <= 12; i++) { const px = 220 + i * 25, py = 300 - Math.sin(i * 0.7) * 50 - i * 9; i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
    x.fillStyle = cob; for (let i = 0; i < 3; i++) x.fillRect(220 + i * 100, 120, 86, 48);
  } else if (kind === 1) { // language: tokens with attention arcs
    const rows: [number, number][] = [];
    for (let r = 0; r < 6; r++) { let px = 60; while (px < 520) { const w = 30 + rnd() * 70; if (px + w > 540) break; rows.push([px + w / 2, 90 + r * 52]); x.fillStyle = rnd() > 0.75 ? cob : "rgba(207,220,255,.35)"; x.beginPath(); x.roundRect(px, 76 + r * 52, w, 26, 13); x.fill(); px += w + 12; } }
    x.strokeStyle = "rgba(207,220,255,.7)"; x.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) { const a = rows[Math.floor(rnd() * rows.length)], b = rows[Math.floor(rnd() * rows.length)]; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 60, b[0], b[1]); x.stroke(); }
  } else if (kind === 2) { // vision: feature maps and a detection box
    for (let r = 0; r < 5; r++) for (let q = 0; q < 8; q++) { const v = rnd(); x.fillStyle = `rgba(${90 + v * 160},${120 + v * 110},255,${0.2 + v * 0.75})`; x.fillRect(60 + q * 62, 60 + r * 64, 50, 50); }
    x.strokeStyle = "#ffffff"; x.lineWidth = 3; x.strokeRect(184, 118, 176, 168);
    x.fillStyle = "#ffffff"; x.font = "600 22px monospace"; x.fillText("FACE 0.87", 190, 108);
  } else { // data: point cloud over table rows
    for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? "rgba(207,220,255,.18)" : "rgba(207,220,255,.08)"; x.fillRect(50, 50 + i * 38, 500, 34); }
    for (let i = 0; i < 160; i++) { const cx = 300 + (rnd() - 0.5) * 420, cy = 220 + (rnd() - 0.5) * 300; x.fillStyle = rnd() > 0.7 ? "#ffffff" : cob; x.beginPath(); x.arc(cx, cy, 2 + rnd() * 3, 0, 7); x.fill(); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.repeat.set(1 / W, 1 / H); t.offset.set(0.5, 0.5);
  return t;
}

const streamVert = /* glsl */ `
attribute float aO; attribute float aS; uniform float uT; uniform float uSpan; uniform float uSize; varying float vA;
void main(){ vec3 p = position; float y = mod(aO + uT * aS, 1.); p.y = (y - .5) * uSpan;
  vA = sin(y * 3.14159);
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_PointSize = uSize / -mv.z; gl_Position = projectionMatrix * mv; }`;
const streamFrag = /* glsl */ `
varying float vA; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard;
  gl_FragColor = vec4(.7, .8, 1., smoothstep(.5, 0., d) * vA * .9); }`;

function Scene(props: Props) {
  const live = useRef(props); live.current = props;
  const { gl, scene, camera } = useThree();
  const reduced = useMemo(() => prefersReducedMotion(), []);

  useEffect(() => {
    const env = new THREE.Scene();
    const panel = (c: THREE.Color, w: number, h: number, pos: [number, number, number], rot: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
      m.position.set(...pos); m.rotation.set(...rot); env.add(m);
    };
    panel(new THREE.Color(6, 6, 6.5), 8, 2, [0, 6, 0], [Math.PI / 2, 0, 0]);
    panel(new THREE.Color(0.6, 1.1, 6), 3, 8, [-6, 0, 1], [0, Math.PI / 2, 0]);
    panel(new THREE.Color(3, 3.4, 4), 1, 6, [6, 1, -2], [0, -Math.PI / 2, 0]);
    panel(new THREE.Color(1.5, 1.8, 4), 6, 3, [0, -1, -7], [0, 0, 0]);
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(env, 0.04).texture;
    scene.environment = tex; pm.dispose();
    return () => { tex.dispose(); scene.environment = null; };
  }, [gl, scene]);

  const res = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(roundedRect(W, H, 0.28), { depth: 0.06, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 10 });
    geo.rotateX(-Math.PI / 2); geo.center();
    const slabs = [0, 1, 2, 3].map((k) => {
      const tex = surface(k);
      const top = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35, metalness: 0.2, roughness: 0.25, clearcoat: 1 });
      const side = new THREE.MeshPhysicalMaterial({ color: 0x2440ff, metalness: 0.55, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4, emissive: 0x3355ff, emissiveIntensity: 0 });
      return { top, side, tex };
    });
    // Data rising through the stack.
    const M = 420, pos = new Float32Array(M * 3), o = new Float32Array(M), sp = new Float32Array(M);
    for (let i = 0; i < M; i++) {
      pos[i * 3] = (Math.random() - 0.5) * W * 0.8; pos[i * 3 + 2] = (Math.random() - 0.5) * H * 0.8;
      o[i] = Math.random(); sp[i] = 0.08 + Math.random() * 0.16;
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    sg.setAttribute("aO", new THREE.BufferAttribute(o, 1));
    sg.setAttribute("aS", new THREE.BufferAttribute(sp, 1));
    const sm = new THREE.ShaderMaterial({ vertexShader: streamVert, fragmentShader: streamFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uSpan: { value: 4 }, uSize: { value: 22 * gl.getPixelRatio() } } });
    // Soft glow under the stack.
    const gc = document.createElement("canvas"); gc.width = gc.height = 128;
    const gx = gc.getContext("2d")!, rg = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, "rgba(51,85,255,.6)"); rg.addColorStop(1, "rgba(51,85,255,0)");
    gx.fillStyle = rg; gx.fillRect(0, 0, 128, 128);
    return { geo, slabs, sg, sm, glow: new THREE.CanvasTexture(gc) };
  }, [gl]);
  useEffect(() => () => {
    res.geo.dispose(); res.sg.dispose(); res.sm.dispose(); res.glow.dispose();
    res.slabs.forEach((s) => { s.top.dispose(); s.side.dispose(); s.tex.dispose(); });
  }, [res]);

  const grp = useRef<THREE.Group>(null);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const shadow = useRef<THREE.Mesh>(null);
  const stream = useRef<THREE.Points>(null);
  const st = useMemo(() => ({ pp: 0, t: 0, act: [0, 0, 0, 0], a: new THREE.Vector3(), anchor: new THREE.Vector3(W / 2 + 0.05, 0, H / 2), cam: new THREE.Vector3() }), []);

  useFrame((_, delta) => {
    const P = live.current, g = grp.current; if (!g) return;
    const dt = Math.min(delta, 0.05);
    if (!reduced) st.t += dt;
    st.pp += ((P.progress.current ?? 1) - st.pp) * 0.1;
    const k = st.pp;
    const open = Math.min(1, k / 0.12), e = 1 - Math.pow(1 - open, 3);
    const gap = 0.22 + e * 0.95;
    const hv = P.hover.current ?? -1, stepIdx = hv >= 0 ? hv : (P.step.current ?? -1);
    // Slab index 0 is drawn on top; steps run data (bottom) to product (top).
    const activeSlab = stepIdx >= 0 ? N - 1 - stepIdx : -1;
    meshes.current.forEach((m, i) => {
      if (!m) return;
      st.act[i] += ((i === activeSlab ? 1 : 0) - st.act[i]) * 0.1;
      const a = st.act[i];
      m.position.set(a * 0.9, (1.5 - i) * gap + a * 0.25, a * 0.6);
      m.rotation.set(a * 0.18, (1.5 - i) * e * 0.1 - a * 0.25, 0);
      const s = res.slabs[i];
      s.top.emissiveIntensity = 0.28 + a * 0.75;
      s.side.emissiveIntensity = a * 0.55;
      const dim = activeSlab >= 0 && i !== activeSlab ? 0.55 : 1;
      s.top.color.setScalar(dim); s.side.color.setRGB(0.14 * dim, 0.25 * dim, dim);
    });
    if (shadow.current) shadow.current.position.y = -1.5 * gap - 0.4;
    if (stream.current) { res.sm.uniforms.uSize.value = 22 * gl.getPixelRatio(); res.sm.uniforms.uT.value = st.t; res.sm.uniforms.uSpan.value = gap * 3 + 1.2; }
    // The camera orbits a quarter turn across the section and dips toward the active layer.
    g.rotation.y = -0.55 + k * 0.9 + (reduced ? 0 : Math.sin(st.t * 0.35) * 0.05);
    const ty = activeSlab >= 0 ? (1.5 - activeSlab) * gap * 0.35 : 0;
    st.cam.set(7, 5.6 - k * 1.2, 8.5);
    camera.position.lerp(st.cam, 0.08);
    camera.lookAt(0, ty, 0);

    // Tag + leader line pinned to the active layer's front corner.
    const tag = P.tagRef.current, svg = P.svgRef.current, wrap = P.wrapRef.current;
    if (!tag || !svg || !wrap) return;
    const m = activeSlab >= 0 ? meshes.current[activeSlab] : null;
    if (!m || window.innerWidth <= 900) { tag.style.opacity = "0"; if (svg.innerHTML) svg.innerHTML = ""; return; }
    g.updateMatrixWorld();
    st.a.copy(st.anchor).applyMatrix4(m.matrixWorld).project(camera);
    const cr = gl.domElement.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    const x2 = ((st.a.x + 1) / 2) * cr.width + cr.left - wr.left, y2 = ((1 - st.a.y) / 2) * cr.height + cr.top - wr.top;
    // Tag sits to the right of the layer, kept inside the canvas column.
    const tw = tag.offsetWidth, maxX = cr.right - wr.left - tw - 4;
    const tx = Math.min(x2 + 56, maxX), ty2 = y2 + 46;
    tag.style.opacity = "1";
    tag.style.transform = `translate(${tx}px, ${ty2 - tag.offsetHeight / 2}px)`;
    svg.innerHTML = `<path d="M${x2} ${y2}L${tx - 24} ${ty2}H${tx}"/><circle cx="${x2}" cy="${y2}" r="4"/>`;
  });

  return (
    <>
      <group ref={grp}>
        {res.slabs.map((s, i) => <mesh key={i} ref={(el) => { meshes.current[i] = el; }} geometry={res.geo} material={[s.top, s.side]} />)}
        <points ref={stream} geometry={res.sg} material={res.sm} frustumCulled={false} />
      </group>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.2, 4.4]} />
        <meshBasicMaterial map={res.glow} transparent depthWrite={false} />
      </mesh>
    </>
  );
}

export default function PipelineScene(props: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
      <Canvas frameloop={useSceneLoop(visible)} dpr={[1, 1.5]} camera={{ position: [7, 5.6, 8.5], fov: 33 }}
        gl={{ antialias: true, alpha: true, toneMappingExposure: 1.15 }}>
        <AdaptiveDpr />
        <Scene {...props} />
      </Canvas>
    </div>
  );
}
