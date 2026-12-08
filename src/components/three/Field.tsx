"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/gsap";
import { useSceneLoop } from "./perf";

/* A tunnel of points behind the whole page. Scrolling flies the camera forward through it,
   scroll speed brightens and stretches it, so the page reads as one continuous 3D space. */

const DEPTH = 70;
const vert = /* glsl */ `
attribute float aT; uniform float uZ; uniform float uV; uniform float uS; varying float vA; varying float vT;
void main(){
  vec3 p = position; p.z = mod(p.z + uZ, ${DEPTH}.) - ${DEPTH}.;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  float near = smoothstep(0., 6., -mv.z), far = 1. - smoothstep(${(DEPTH * 0.55).toFixed(1)}, ${DEPTH}.0, -mv.z);
  vA = near * far; vT = aT;
  gl_PointSize = uS * (.6 + aT) * (1. + uV * 1.6) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const frag = /* glsl */ `
varying float vA; varying float vT; uniform float uV;
void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard;
  vec3 c = mix(vec3(.2, .33, 1.), vec3(.75, .82, 1.), vT);
  gl_FragColor = vec4(c, smoothstep(.5, 0., d) * vA * (.38 + uV * .5)); }`;

function Points() {
  const { gl } = useThree();
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const N = useMemo(() => (window.innerWidth < 700 ? 700 : 1600), []);
  const geo = useMemo(() => {
    const pos = new Float32Array(N * 3), t = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      // Keep a clear lane in the middle so content never sits on a dense cluster.
      const a = Math.random() * Math.PI * 2, r = 2.6 + Math.pow(Math.random(), 0.6) * 11;
      pos[i * 3] = Math.cos(a) * r * 1.5; pos[i * 3 + 1] = Math.sin(a) * r; pos[i * 3 + 2] = -Math.random() * DEPTH;
      t[i] = Math.random() ** 4;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aT", new THREE.BufferAttribute(t, 1));
    return g;
  }, [N]);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uZ: { value: 0 }, uV: { value: 0 }, uS: { value: 26 * gl.getPixelRatio() } },
  }), [gl]);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  const st = useRef({ last: 0, v: 0, t: 0, mx: 0, my: 0 });
  useEffect(() => {
    const m = (e: PointerEvent) => { st.current.mx = e.clientX / innerWidth - 0.5; st.current.my = e.clientY / innerHeight - 0.5; };
    addEventListener("pointermove", m);
    return () => removeEventListener("pointermove", m);
  }, []);

  useFrame(({ camera }, dt) => {
    const s = st.current, y = window.scrollY;
    const raw = Math.min(Math.abs(y - s.last) / Math.max(dt, 0.001) / 4000, 1);
    s.last = y;
    s.v += (raw - s.v) * 0.08;
    if (!reduced) s.t += Math.min(dt, 0.05);
    mat.uniforms.uZ.value = y * 0.012 + s.t * 0.35;
    mat.uniforms.uV.value = s.v;
    camera.position.x += (s.mx * 1.2 - camera.position.x) * 0.04;
    camera.position.y += (-s.my * 0.8 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, -30);
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

export default function Field() {
  return (
    <div className="field" aria-hidden="true">
      <Canvas frameloop={useSceneLoop(true)} dpr={1} camera={{ position: [0, 0, 0], fov: 70, near: 0.1, far: 120 }} gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}>
        <Points />
      </Canvas>
    </div>
  );
}
