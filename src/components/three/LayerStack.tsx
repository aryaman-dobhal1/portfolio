"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/gsap";

type Props = {
  progress: RefObject<number>;
  hover: RefObject<number>;
  svgRef: RefObject<SVGSVGElement | null>;
  wrapRef: RefObject<HTMLDivElement | null>;
  labels: RefObject<(HTMLDivElement | null)[]>;
};

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function circuitTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const x = c.getContext("2d")!;
  let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  x.fillStyle = "#0a1450"; x.fillRect(0, 0, 512, 512); x.strokeStyle = "#7f9bff"; x.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    let px = 256 + (rnd() - 0.5) * 120, py = 256 + (rnd() - 0.5) * 120;
    x.beginPath(); x.moveTo(px, py);
    for (let s = 0; s < 4; s++) { if (rnd() > 0.5) px += (rnd() - 0.5) * 220; else py += (rnd() - 0.5) * 220; x.lineTo(px, py); }
    x.globalAlpha = 0.35 + rnd() * 0.6; x.stroke();
    x.beginPath(); x.arc(px, py, 4, 0, 7); x.fillStyle = "#cfe0ff"; x.fill();
  }
  x.globalAlpha = 1; x.fillStyle = "#3355ff"; x.fillRect(206, 206, 100, 100); x.strokeStyle = "#cfe0ff"; x.strokeRect(206, 206, 100, 100);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / 3, 1 / 2.2); t.offset.set(0.5, 0.5);
  return t;
}

function glowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(51,85,255,.55)"); g.addColorStop(1, "rgba(51,85,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function Slabs(props: Props) {
  const live = useRef(props); live.current = props;
  const { gl, scene, camera } = useThree();
  const reduced = useMemo(() => prefersReducedMotion(), []);

  // Studio lighting baked into an environment map so the glossy slabs have something to reflect.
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
    scene.environment = tex;
    pm.dispose();
    return () => { tex.dispose(); scene.environment = null; };
  }, [gl, scene]);

  const { geo, mats, glow } = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(roundedRect(3, 2.2, 0.28), { depth: 0.06, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 10 });
    geo.rotateX(-Math.PI / 2); geo.center();
    const tex = circuitTexture();
    const mats = [
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.7, metalness: 0.2, roughness: 0.2, clearcoat: 1 }),
      ...[0x2440ff, 0x1a2bd0, 0x121c8c].map((c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.55, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4, emissive: 0x3355ff, emissiveIntensity: 0 })),
    ];
    return { geo, mats, glow: glowTexture() };
  }, []);

  const grp = useRef<THREE.Group>(null);
  const slabs = useRef<(THREE.Mesh | null)[]>([]);
  const shadow = useRef<THREE.Mesh>(null);
  const st = useMemo(() => ({ pp: 1, t: 0, lift: [0, 0, 0, 0], a: new THREE.Vector3(), anchor: new THREE.Vector3(1.55, 0, 1.15) }), []);

  useEffect(() => { camera.lookAt(0, 0, 0); }, [camera]);

  useFrame((_, delta) => {
    const P = live.current, g = grp.current; if (!g) return;
    if (!reduced) st.t += Math.min(delta, 0.05);
    st.pp += ((P.progress.current ?? 1) - st.pp) * 0.12;
    const k = st.pp, e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, gap = 0.2 + e * 0.78;
    const hv = P.hover.current ?? -1;
    slabs.current.forEach((s, i) => {
      if (!s) return;
      st.lift[i] += ((i === hv ? 1 : 0) - st.lift[i]) * 0.12;
      s.position.set(st.lift[i] * 0.35, (1.5 - i) * gap + st.lift[i] * 0.3, 0);
      s.rotation.y = (1.5 - i) * e * 0.12;
      if (i) (s.material as THREE.MeshPhysicalMaterial).emissiveIntensity = st.lift[i] * 0.5;
    });
    if (shadow.current) shadow.current.position.y = -1.5 * gap - 0.35;
    g.rotation.y = -0.35 + Math.sin(st.t * 0.4) * 0.08 + e * 0.25;

    const wide = window.innerWidth > 900;
    const act = hv >= 0 ? hv : wide && !reduced ? Math.max(0, Math.min(3, Math.floor(k * 4 - 0.001))) : -1;
    const labels = P.labels.current ?? [];
    labels.forEach((l, i) => l?.classList.toggle("on", i === act));

    const svg = P.svgRef.current, wrap = P.wrapRef.current;
    if (!svg || !wrap) return;
    if (!wide) { if (svg.innerHTML) svg.innerHTML = ""; return; }
    g.updateMatrixWorld();
    const cr = gl.domElement.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    let o = "";
    slabs.current.forEach((s, i) => {
      const lb = labels[i]; if (!s || !lb) return;
      st.a.copy(st.anchor).applyMatrix4(s.matrixWorld).project(camera);
      const x2 = ((st.a.x + 1) / 2) * cr.width + cr.left - wr.left, y2 = ((1 - st.a.y) / 2) * cr.height + cr.top - wr.top;
      const b = lb.getBoundingClientRect(), x1 = b.left - wr.left, y1 = b.top - wr.top + 24;
      o += `<path d="M${x1} ${y1}H${x1 - 28}L${x2} ${y2}"/><circle cx="${x2}" cy="${y2}" r="3.5"/>`;
    });
    svg.innerHTML = o;
  });

  return (
    <>
      <group ref={grp}>
        {mats.map((m, i) => <mesh key={i} ref={(el) => { slabs.current[i] = el; }} geometry={geo} material={m} />)}
      </group>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 5]} />
        <meshBasicMaterial map={glow} transparent depthWrite={false} />
      </mesh>
    </>
  );
}

export default function LayerStack(props: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
      <Canvas frameloop={visible ? "always" : "never"} dpr={[1, 1.75]} camera={{ position: [7, 6.2, 8.5], fov: 30 }}
        gl={{ antialias: true, alpha: true, toneMappingExposure: 1.15 }}>
        <Slabs {...props} />
      </Canvas>
    </div>
  );
}
