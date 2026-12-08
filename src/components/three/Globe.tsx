"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/gsap";
import { AdaptiveDpr, useSceneLoop } from "./perf";

/* A dotted globe: home marker in India, signal arcs going out to the world's tech hubs. */

const R = 2;
const HOME: [number, number] = [28.6, 77.2];
const HUBS: [number, number][] = [[37.77, -122.42], [40.71, -74.0], [51.5, -0.12], [52.52, 13.4], [1.35, 103.82], [35.68, 139.69], [-33.87, 151.21], [25.2, 55.27], [43.65, -79.38], [12.97, 77.59]];

const ll = (lat: number, lon: number, r = R) => {
  const p = (lat * Math.PI) / 180, l = (lon * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(p) * Math.sin(l) * r, Math.sin(p) * r, Math.cos(p) * Math.cos(l) * r);
};

const dotVert = /* glsl */ `
uniform float uS; varying float vF;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normalize(position));
  vF = clamp(n.z * 1.2 + .25, 0., 1.); gl_PointSize = uS / -mv.z; gl_Position = projectionMatrix * mv; }`;
const dotFrag = /* glsl */ `
varying float vF; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard;
  gl_FragColor = vec4(mix(vec3(.2,.33,1.), vec3(.75,.82,1.), vF), (.12 + vF * .8) * smoothstep(.5, .1, d)); }`;
const atmoVert = /* glsl */ `
varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const atmoFrag = /* glsl */ `
varying vec3 vN; void main(){ float i = pow(max(.68 - dot(vN, vec3(0., 0., 1.)), 0.), 3.5); gl_FragColor = vec4(.2, .33, 1., 1.) * i * 1.1; }`;

function World({ tagRef }: { tagRef: RefObject<HTMLDivElement | null> }) {
  const { gl, camera } = useThree();
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const res = useMemo(() => {
    const n = window.innerWidth < 700 ? 1600 : 3200, pos = new Float32Array(n * 3), g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), t = g * i;
      const j = 1 + (Math.random() - 0.5) * 0.012, jt = t + (Math.random() - 0.5) * 0.04;
      pos[i * 3] = Math.cos(jt) * r * R * j; pos[i * 3 + 1] = y * R * j; pos[i * 3 + 2] = Math.sin(jt) * r * R * j;
    }
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dm = new THREE.ShaderMaterial({ vertexShader: dotVert, fragmentShader: dotFrag, transparent: true, depthWrite: false, uniforms: { uS: { value: 34 * gl.getPixelRatio() } } });
    const am = new THREE.ShaderMaterial({ vertexShader: atmoVert, fragmentShader: atmoFrag, transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false });
    const home = ll(...HOME);
    const arcs = HUBS.map((h, k) => {
      const b = ll(...h), mid = home.clone().add(b).multiplyScalar(0.5), d = home.distanceTo(b);
      mid.normalize().multiplyScalar(R + d * 0.38);
      const curve = new THREE.QuadraticBezierCurve3(home, mid, b);
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(64));
      const mat = new THREE.LineBasicMaterial({ color: k % 3 ? 0xa9bbff : 0x5b78ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
      return { curve, geo, mat, line: new THREE.Line(geo, mat), off: k * 0.55, dur: 2.4 + (k % 4) * 0.4 };
    });
    return { dg, dm, am, home, arcs };
  }, [gl]);
  useEffect(() => () => { res.dg.dispose(); res.dm.dispose(); res.am.dispose(); res.arcs.forEach((a) => { a.geo.dispose(); a.mat.dispose(); }); }, [res]);

  const spin = useRef<THREE.Group>(null);
  const heads = useRef<(THREE.Mesh | null)[]>([]);
  const ring = useRef<THREE.Mesh>(null);
  const st = useMemo(() => ({ t: 0, mx: 0, my: 0, tx: 0, ty: 0, drag: 0, v: new THREE.Vector3() }), []);
  useEffect(() => {
    const m = (e: PointerEvent) => { st.tx = e.clientX / innerWidth - 0.5; st.ty = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", m);
    return () => removeEventListener("pointermove", m);
  }, [st]);

  // Start with India facing the viewer.
  const base = useMemo(() => -(HOME[1] * Math.PI) / 180, []);

  useFrame((_, delta) => {
    const g = spin.current; if (!g) return;
    if (!reduced) st.t += Math.min(delta, 0.05);
    res.dm.uniforms.uS.value = 34 * gl.getPixelRatio();
    st.mx += (st.tx - st.mx) * 0.05; st.my += (st.ty - st.my) * 0.05;
    g.rotation.y = base + Math.sin(st.t * 0.18) * 0.7 + st.mx * 0.8;
    g.rotation.x = (HOME[0] * Math.PI) / 180 * 0.6 + st.my * 0.4;
    res.arcs.forEach((a, k) => {
      const p = reduced ? 1 : ((st.t + a.off) % a.dur) / a.dur;
      const grow = Math.min(1, p * 1.6), fade = p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1;
      a.geo.setDrawRange(0, Math.floor(grow * 65));
      a.mat.opacity = 0.85 * fade;
      const h = heads.current[k];
      if (h) { a.curve.getPoint(grow, h.position); h.visible = grow < 1; }
    });
    if (ring.current) { const s = 1 + ((st.t * 0.8) % 1) * 2.2; ring.current.scale.setScalar(s); (ring.current.material as THREE.MeshBasicMaterial).opacity = 1 - (s - 1) / 2.2; }

    const tag = tagRef.current;
    if (tag) {
      g.updateMatrixWorld();
      st.v.copy(res.home).applyMatrix4(g.matrixWorld).project(camera);
      const cr = gl.domElement.getBoundingClientRect(), par = tag.offsetParent?.getBoundingClientRect();
      if (par) {
        const x = ((st.v.x + 1) / 2) * cr.width + cr.left - par.left, y = ((1 - st.v.y) / 2) * cr.height + cr.top - par.top;
        tag.style.transform = `translate(${x + 18}px, ${y - 34}px)`;
      }
    }
  });

  const homeQ = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), res.home.clone().normalize()), [res]);

  return (
    <group ref={spin}>
      <points geometry={res.dg} material={res.dm} />
      <mesh scale={1.12} material={res.am}><sphereGeometry args={[R, 48, 48]} /></mesh>
      <mesh><sphereGeometry args={[R * 0.985, 48, 48]} /><meshBasicMaterial color="#05070d" /></mesh>
      {res.arcs.map((a, k) => (
        <group key={k}>
          <primitive object={a.line} />
          <mesh ref={(el) => { heads.current[k] = el; }}><sphereGeometry args={[0.022, 8, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
        </group>
      ))}
      <mesh position={res.home}><sphereGeometry args={[0.06, 16, 16]} /><meshBasicMaterial color="#45e39a" /></mesh>
      <mesh ref={ring} position={res.home.clone().multiplyScalar(1.002)} quaternion={homeQ}>
        <ringGeometry args={[0.08, 0.1, 40]} /><meshBasicMaterial color="#45e39a" transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

export default function Globe() {
  const wrap = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className="globe" role="img" aria-label="A globe with signals travelling from India to cities around the world">
      <Canvas frameloop={useSceneLoop(visible)} dpr={[1, 1.5]} camera={{ position: [0, 0, 7.4], fov: 40 }} gl={{ antialias: true, alpha: true }}>
        <AdaptiveDpr />
        <World tagRef={tag} />
      </Canvas>
      <div className="gtag mono" ref={tag}><i className="dot" />India · IST</div>
    </div>
  );
}
