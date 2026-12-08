"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { ShapeKey } from "@/data/content";
import { anchorIndex, buildShapes } from "@/lib/shapes";
import { prefersReducedMotion } from "@/lib/gsap";
import { AdaptiveDpr, useSceneLoop } from "./perf";
import { sfx } from "@/lib/sound";
import { boot } from "@/lib/boot";

type Props = {
  shape: ShapeKey;
  heroRef: RefObject<HTMLElement | null>;
  svgRef: RefObject<SVGSVGElement | null>;
  getActiveEl: () => HTMLElement | null;
  getBounds: () => { left: number; right: number };
  scrollRef: RefObject<number>;
};

const vert = /* glsl */ `
attribute float aT; uniform float uS; varying float vT; varying float vF;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = uS * (.55 + aT * .9) / -mv.z;
  gl_Position = projectionMatrix * mv; vT = aT; vF = clamp((-mv.z - 6.5) / 5., 0., 1.); }`;
const frag = /* glsl */ `
varying float vT; varying float vF;
void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; float a = smoothstep(.5, .0, d);
  vec3 c = mix(vec3(.2, .33, 1.), vec3(.86, .9, 1.), vT); gl_FragColor = vec4(c, a * (.95 - vF * .55)); }`;

const lead = (x1: number, y1: number, x2: number, y2: number) => {
  const mx = x1 + (x2 > x1 ? 28 : -28);
  return `<path d="M${x1} ${y1}H${mx}L${x2} ${y2}"/><circle cx="${x2}" cy="${y2}" r="3.5"/>`;
};

function Particles(props: Props & { pulse: RefObject<number> }) {
  const live = useRef(props);
  live.current = props;
  const { camera, size, gl } = useThree();
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const N = useMemo(() => (window.innerWidth < 700 ? 3200 : 6500), []);
  const shapes = useMemo(() => buildShapes(N), [N]);
  const anchors = useMemo(() => Object.fromEntries(Object.entries(shapes).map(([k, a]) => [k, anchorIndex(a)])) as Record<ShapeKey, number>, [shapes]);

  const { geo, cur, spd, ph, cph } = useMemo(() => {
    const cur = new Float32Array(N * 3), tone = new Float32Array(N), spd = new Float32Array(N), ph = new Float32Array(N), cph = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u), r = 3 + Math.random() * 5;
      cur[i * 3] = s * Math.cos(a) * r; cur[i * 3 + 1] = u * r; cur[i * 3 + 2] = s * Math.sin(a) * r;
      tone[i] = Math.random() ** 3; spd[i] = 0.035 + Math.random() * 0.05; const a2 = Math.random() * 6.28; ph[i] = Math.sin(a2); cph[i] = Math.cos(a2);
    }
    if (reduced) cur.set(shapes.core);
    // First visit: everything starts behind the viewer and streams in to form the boot line.
    else if (boot.init()) for (let i = 0; i < N; i++) { cur[i * 3] = (Math.random() - 0.5) * 10; cur[i * 3 + 1] = (Math.random() - 0.5) * 6; cur[i * 3 + 2] = 10 + Math.random() * 14; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(cur, 3));
    geo.setAttribute("aT", new THREE.BufferAttribute(tone, 1));
    return { geo, cur, spd, ph, cph };
  }, [N, reduced, shapes]);

  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uS: { value: 30 * gl.getPixelRatio() } },
  }), [gl]);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  useEffect(() => {
    boot.mark("shapes", `${N.toLocaleString("en")} particles × ${Object.keys(shapes).length} shapes`);
    // Boot finished: the line bursts into the swarm.
    boot.onDone(() => { props.pulse.current = 1.6; });
  }, [N, shapes, props.pulse]);

  const pts = useRef<THREE.Points>(null);
  const target = useRef(shapes.core);
  const key = useRef<ShapeKey>("core");
  useEffect(() => {
    target.current = shapes[props.shape];
    key.current = props.shape;
    props.pulse.current = Math.max(props.pulse.current, 0.5);
    if (reduced) { cur.set(target.current); geo.attributes.position.needsUpdate = true; }
  }, [props.shape, props.pulse, shapes, reduced, cur, geo]);

  // Pointer in canvas space, tracked on window because the hero copy sits above the canvas.
  const ptr = useRef({ mx: 0, my: 0, inside: false, ndc: new THREE.Vector2() });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const b = gl.domElement.getBoundingClientRect(), p = ptr.current;
      p.mx = e.clientX / window.innerWidth - 0.5; p.my = e.clientY / window.innerHeight - 0.5;
      p.ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      p.inside = e.clientY > b.top && e.clientY < b.bottom && e.clientX > b.left && e.clientX < b.right;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [gl]);

  // Place the swarm in the gap between the intro copy and the project list.
  useEffect(() => {
    const p = pts.current;
    if (!p) return;
    const cam = camera as THREE.PerspectiveCamera;
    const ppu = size.height / (2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
    if (window.innerWidth > 900) {
      const cr = gl.domElement.getBoundingClientRect(), b = live.current.getBounds();
      const l = b.left - cr.left, r = b.right - cr.left;
      p.position.x = ((l + r) / 2 - size.width / 2) / ppu;
      p.scale.setScalar(Math.max(0.6, Math.min(1.15, (r - l) / (5.2 * ppu))));
    } else {
      p.position.x = 0;
      p.scale.setScalar(Math.min(1, size.width / (5.6 * ppu)));
    }
  }, [size, camera, gl]);

  const tmp = useMemo(() => ({
    ray: new THREE.Raycaster(), plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit: new THREE.Vector3(),
    inv: new THREE.Matrix4(), m: new THREE.Vector3(), v: new THREE.Vector3(), a: new THREE.Vector3(), rot: { x: 0, y: 0 }, t: 0,
  }), []);

  useFrame((_, delta) => {
    const p = pts.current; if (!p) return;
    const { ray, plane, hit, inv, m, v, a, rot } = tmp;
    const sc = live.current.scrollRef.current ?? 0, pu = live.current.pulse, ptrS = ptr.current;
    if (!reduced) tmp.t += Math.min(delta, 0.05);
    const t = tmp.t;
    const booting = boot.active, bp = booting ? boot.progress() : 1;
    rot.y += ((booting || reduced ? 0 : Math.sin(t * 0.25) * 0.5) + (booting ? 0 : ptrS.mx * 0.9 + sc * 1.6) - rot.y) * 0.05;
    rot.x += ((booting ? 0 : ptrS.my * 0.45) - rot.x) * 0.05;
    mat.uniforms.uS.value = 30 * gl.getPixelRatio();
    p.rotation.set(rot.x, rot.y, 0);
    p.position.y = sc * 1.4;
    p.updateMatrixWorld();

    if (!reduced) {
      let rep = false;
      if (ptrS.inside) {
        ray.setFromCamera(ptrS.ndc, camera);
        if (ray.ray.intersectPlane(plane, hit)) {
          inv.copy(p.matrixWorld).invert(); m.copy(hit).applyMatrix4(inv); v.copy(ray.ray.direction).transformDirection(inv); rep = true;
        }
      }
      const T = target.current, RR = 0.75, wob = 0.02 + sc * 0.25, burst = pu.current + sc * 0.04;
      // Per-particle wobble from one shared sin/cos plus a stored phase: no trig inside the loop.
      const gs = Math.sin(t * 1.3) * wob, gc = Math.cos(t * 1.3) * wob;
      for (let i = 0, j = 0; i < N; i++, j += 3) {
        const k = spd[i], ws = gs * cph[i] + gc * ph[i], wc = gc * cph[i] - gs * ph[i];
        let x = cur[j], y = cur[j + 1], z = cur[j + 2];
        if (booting) {
          // Boot: a waveform line that fills left to right with real load progress.
          const f = i / N, lx = -3.4 + 6.8 * f;
          const lit = f <= bp;
          const ty = lit ? Math.sin(lx * 2.2 - t * 5) * 0.2 * Math.sin(f * Math.PI) + ph[i] * 0.05 : 0;
          x += (lx - x) * k * 1.4; y += (ty - y) * k * 1.4; z += ((lit ? cph[i] * 0.05 : 16) - z) * k * 1.4;
          cur[j] = x; cur[j + 1] = y; cur[j + 2] = z;
          continue;
        }
        x += (T[j] + ws - x) * k;
        y += (T[j + 1] + wc - y) * k;
        z += (T[j + 2] - ws * 0.7 - z) * k;
        if (burst > 0.01) { const l = Math.sqrt(x * x + y * y + z * z) + 0.001, pk = burst * k; x += (x / l) * pk; y += (y / l) * pk; z += (z / l) * pk; }
        if (rep) {
          const wx = x - m.x, wy = y - m.y, wz = z - m.z, pr = wx * v.x + wy * v.y + wz * v.z;
          const px = wx - pr * v.x, py = wy - pr * v.y, pz = wz - pr * v.z, d2 = px * px + py * py + pz * pz;
          if (d2 < RR * RR) { const d = Math.sqrt(d2) + 1e-4, f = ((RR - d) / d) * 0.22; x += px * f; y += py * f; z += pz * f; }
        }
        cur[j] = x; cur[j + 1] = y; cur[j + 2] = z;
      }
      pu.current *= 0.9;
      geo.attributes.position.needsUpdate = true;
    }

    // Callout line from the active project card to a point on the shape.
    const svg = live.current.svgRef.current, hero = live.current.heroRef.current, el = live.current.getActiveEl();
    if (!svg || !hero) return;
    if (window.innerWidth <= 900 || !el || key.current === "core") { if (svg.innerHTML) svg.innerHTML = ""; return; }
    const ai = anchors[key.current] * 3, T = target.current;
    a.set(T[ai], T[ai + 1], T[ai + 2]).applyMatrix4(p.matrixWorld).project(camera);
    const cr = gl.domElement.getBoundingClientRect(), hr = hero.getBoundingClientRect(), br = el.getBoundingClientRect();
    const x2 = ((a.x + 1) / 2) * cr.width + cr.left - hr.left, y2 = ((1 - a.y) / 2) * cr.height + cr.top - hr.top;
    svg.innerHTML = lead(br.left - hr.left, br.top - hr.top + 26, x2, y2);
  });

  return <points ref={pts} geometry={geo} material={mat} />;
}

export default function Swarm(props: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const pulse = useRef(0);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} style={{ position: "absolute", inset: 0 }} onClick={() => { pulse.current = 1.2; sfx.pulse(); }}
      role="img" aria-label="A particle swarm that reforms into a shape for each featured project">
      <Canvas frameloop={useSceneLoop(visible)} dpr={[1, 1.5]} camera={{ position: [0, 0, 9], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          const g = gl.getContext(), ext = g.getExtension("WEBGL_debug_renderer_info");
          const name = ext ? String(g.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "WebGL";
          boot.mark("gl", name.replace(/^ANGLE \((.*)\)$/, "$1").split(",").slice(0, 2).join(",").slice(0, 48));
        }}>
        <AdaptiveDpr />
        <Particles {...props} pulse={pulse} />
      </Canvas>
    </div>
  );
}
