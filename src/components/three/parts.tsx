"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBox } from "@react-three/drei";
import { chipLabel } from "./pcbTexture";

/* ───────────── shared materials ───────────── */

let _m: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  return {
    epoxy: std({ color: "#1b1b20", roughness: 0.5, metalness: 0.05 }),
    plastic: std({ color: "#17171b", roughness: 0.62 }),
    plasticGloss: std({ color: "#141418", roughness: 0.3 }),
    white: std({ color: "#efece4", roughness: 0.55 }),
    shell: std({ color: "#d6dae0", roughness: 0.24, metalness: 1 }),
    shellDark: std({ color: "#8d9198", roughness: 0.4, metalness: 1 }),
    tin: std({ color: "#c9ccd2", roughness: 0.32, metalness: 1 }),
    gold: std({ color: "#e4b65a", roughness: 0.22, metalness: 1 }),
    alu: std({ color: "#d9dde3", roughness: 0.18, metalness: 1 }),
    cavity: std({ color: "#070708", roughness: 0.9 }),
    ceramicTan: std({ color: "#b48553", roughness: 0.6 }),
    ceramicLight: std({ color: "#d9c7a6", roughness: 0.6 }),
    resistor: std({ color: "#121214", roughness: 0.45 }),
    inductor: std({ color: "#3b3c42", roughness: 0.55 }),
    substrate: std({ color: "#2f3d35", roughness: 0.5 }),
    fpc: std({ color: "#ebe6da", roughness: 0.5 }),
    brown: std({ color: "#5a3b22", roughness: 0.5 }),
  };
}
export const mats = () => (_m ??= makeMats());

/* ───────────── helpers ───────────── */

/** Many copies of one mesh in one draw call. */
export function Inst({ geometry, material, matrices, shadow = true }: { geometry: THREE.BufferGeometry; material: THREE.Material; matrices: THREE.Matrix4[]; shadow?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [matrices]);
  if (!matrices.length) return null;
  return <instancedMesh ref={ref} args={[geometry, material, matrices.length]} castShadow={shadow} receiveShadow />;
}

export const mtx = (x: number, y: number, z: number, ry = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sx, sy, sz));

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

/** rounded rectangle path in the XY plane (x centered, y from y0) */
function rr<T extends THREE.Path>(target: T, w: number, h: number, r: number, y0 = 0, x0 = 0) {
  const x = x0 - w / 2;
  r = Math.min(r, w / 2, h / 2);
  target.moveTo(x + r, y0);
  target.lineTo(x + w - r, y0);
  target.quadraticCurveTo(x + w, y0, x + w, y0 + r);
  target.lineTo(x + w, y0 + h - r);
  target.quadraticCurveTo(x + w, y0 + h, x + w - r, y0 + h);
  target.lineTo(x + r, y0 + h);
  target.quadraticCurveTo(x, y0 + h, x, y0 + h - r);
  target.lineTo(x, y0 + r);
  target.quadraticCurveTo(x, y0, x + r, y0);
  return target;
}
function poly<T extends THREE.Path>(target: T, pts: [number, number][]) {
  pts.forEach(([x, y], i) => (i ? target.lineTo(x, y) : target.moveTo(x, y)));
  target.closePath();
  return target;
}
/** hollow profile extruded toward +z, centered on z */
function shellGeo(outer: THREE.Shape, inner: THREE.Path[], depth: number) {
  outer.holes.push(...inner);
  return new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -depth / 2);
}

const geoCache = new Map<string, THREE.BufferGeometry>();
const g = (key: string, make: () => THREE.BufferGeometry) => {
  let v = geoCache.get(key);
  if (!v) geoCache.set(key, (v = make()));
  return v;
};

/** gull-wing leg pointing toward +z, starting at z = 0 */
const gullLeg = (lw: number, hh: number) =>
  g(`gull:${lw}:${hh}`, () =>
    mergeGeometries([box(lw, 0.012, 0.03, 0, hh, 0.015), box(lw, hh, 0.012, 0, hh / 2, 0.03), box(lw, 0.012, 0.035, 0, 0.006, 0.047)]),
  );

/* ───────────── ICs ───────────── */

export function Chip({ size, h, legs = "qfn", pins = 6, label }: { size: [number, number]; h: number; legs?: string; pins?: number; label?: string[] }) {
  const m = mats();
  const [w, d] = size;
  const lift = legs === "qfp" || legs === "soic" ? 0.03 : 0.006;
  const top = useMemo(
    () => new THREE.MeshStandardMaterial({ map: chipLabel(label ?? [], w / d, { bg: "#1b1b20" }), roughness: 0.55, color: "#ffffff" }),
    [label, w, d],
  );
  const matsArr = useMemo(() => [m.epoxy, m.epoxy, top, m.epoxy, m.epoxy, m.epoxy], [m, top]);
  const legMx = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    if (legs === "none") return out;
    const sides = legs === "soic" ? [1, 3] : [0, 1, 2, 3];
    sides.forEach((s) => {
      const along = s % 2 === 0 ? d : w;
      const pitch = (along * 0.8) / pins;
      for (let i = 0; i < pins; i++) {
        const t = (i - (pins - 1) / 2) * pitch;
        const out_ = (s % 2 === 0 ? w : d) / 2;
        // rotation so the leg's +z points outward
        const ry = s === 0 ? -Math.PI / 2 : s === 2 ? Math.PI / 2 : s === 1 ? Math.PI : 0;
        const [x, z] = s === 0 ? [-out_, t] : s === 2 ? [out_, t] : s === 1 ? [t, -out_] : [t, out_];
        out.push(mtx(x, 0, z, ry));
      }
    });
    return out;
  }, [legs, pins, w, d]);
  const pitch = (Math.min(w, d) * 0.8) / pins;
  const legGeo =
    legs === "qfn"
      ? g(`qfn:${pitch.toFixed(3)}`, () => box(pitch * 0.5, 0.022, 0.035, 0, 0.011, 0))
      : gullLeg(Math.min(0.045, pitch * 0.5), Math.min(h * 0.55, 0.05) + lift * 0.4);

  return (
    <group>
      <mesh position={[0, lift + h / 2, 0]} material={matsArr} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      {legs !== "none" && <Inst geometry={legGeo} material={m.tin} matrices={legMx} />}
    </group>
  );
}

export function Dip({ pins, label }: { pins: number; label?: string[] }) {
  const m = mats();
  const L = pins * 0.254;
  const top = useMemo(() => new THREE.MeshStandardMaterial({ map: chipLabel(label ?? [], L / 0.65, { dot: false, bg: "#1b1b20" }), roughness: 0.55 }), [label, L]);
  const arr = useMemo(() => [m.epoxy, m.epoxy, top, m.epoxy, m.epoxy, m.epoxy], [m, top]);
  const leg = g("dipleg", () => mergeGeometries([box(0.05, 0.022, 0.06, 0, 0.17, 0.03), box(0.05, 0.12, 0.018, 0, 0.11, 0.058), box(0.022, 0.36, 0.018, 0, -0.13, 0.058)]));
  const mx = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < pins; i++) {
      const x = (i - (pins - 1) / 2) * 0.254;
      out.push(mtx(x, 0, 0.325, 0), mtx(x, 0, -0.325, Math.PI));
    }
    return out;
  }, [pins]);
  return (
    <group>
      <mesh position={[0, 0.09 + 0.165, 0]} material={arr} castShadow receiveShadow>
        <boxGeometry args={[L, 0.33, 0.65]} />
      </mesh>
      {/* notch + pin-1 dimple */}
      <mesh position={[-L / 2 + 0.001, 0.421, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.07, 20, -Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color="#0c0c0e" roughness={0.8} />
      </mesh>
      <mesh position={[-L / 2 + 0.25, 0.4205, 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.04, 20]} />
        <meshStandardMaterial color="#101013" roughness={0.3} />
      </mesh>
      <Inst geometry={leg} material={m.tin} matrices={mx} />
    </group>
  );
}

export function Lid({ size, label }: { size: number; label?: string[] }) {
  const m = mats();
  const ink = useMemo(
    () => new THREE.MeshStandardMaterial({ map: chipLabel(label ?? [], 1, { ink: "#5c6068", dot: false }), transparent: true, metalness: 0.6, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }),
    [label],
  );
  const caps = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const s = (size + 0.15) / 2 - 0.05;
    for (let i = 0; i < 8; i++) out.push(mtx(-s + (i * 2 * s) / 7, 0.06, -s, 0), mtx(-s + (i * 2 * s) / 7, 0.06, s, 0));
    return out;
  }, [size]);
  return (
    <group>
      <mesh position={[0, 0.03, 0]} material={m.substrate} castShadow receiveShadow>
        <boxGeometry args={[size + 0.15, 0.06, size + 0.15]} />
      </mesh>
      <Inst geometry={g("lidcap", () => box(0.04, 0.02, 0.02, 0, 0.01, 0))} material={m.ceramicTan} matrices={caps} />
      <RoundedBox args={[size, 0.1, size]} radius={0.035} smoothness={4} position={[0, 0.06 + 0.05, 0]} material={m.alu} castShadow receiveShadow />
      <mesh position={[0, 0.1605, 0]} rotation={[-Math.PI / 2, 0, 0]} material={ink}>
        <planeGeometry args={[size * 0.8, size * 0.8]} />
      </mesh>
    </group>
  );
}

export function Can({ size, h, label }: { size: [number, number]; h: number; label?: string[] }) {
  const m = mats();
  const [w, d] = size;
  const ink = useMemo(
    () => new THREE.MeshStandardMaterial({ map: chipLabel(label ?? [], w / d, { ink: "#4b4f57", dot: false }), transparent: true, metalness: 0.8, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }),
    [label, w, d],
  );
  // little stamped dimples along the edges
  const dimples = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const n = Math.round(w / 0.18);
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + 0.5) * (w / n);
      out.push(mtx(x, h, -d / 2 + 0.06), mtx(x, h, d / 2 - 0.06));
    }
    return out;
  }, [w, d, h]);
  return (
    <group>
      <mesh position={[0, h / 2, 0]} material={m.shell} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      <mesh position={[0, 0.01, 0]} material={m.tin}>
        <boxGeometry args={[w + 0.025, 0.02, d + 0.025]} />
      </mesh>
      <Inst geometry={g("dimple", () => new THREE.CylinderGeometry(0.025, 0.025, 0.006, 10))} material={m.shellDark} matrices={dimples} shadow={false} />
      <mesh position={[0, h + 0.0008, 0.05]} rotation={[-Math.PI / 2, 0, 0]} material={ink}>
        <planeGeometry args={[w * 0.85, d * 0.6]} />
      </mesh>
    </group>
  );
}

export function Sot223() {
  const m = mats();
  const legs = useMemo(() => [mtx(-0.23, 0, 0.175), mtx(0, 0, 0.175), mtx(0.23, 0, 0.175)], []);
  return (
    <group>
      <mesh position={[0, 0.03 + 0.08, -0.02]} material={m.epoxy} castShadow>
        <boxGeometry args={[0.65, 0.16, 0.35]} />
      </mesh>
      <Inst geometry={gullLeg(0.07, 0.07)} material={m.tin} matrices={legs} />
      <mesh position={[0, 0.03, -0.27]} material={m.tin} castShadow>
        <boxGeometry args={[0.3, 0.02, 0.16]} />
      </mesh>
      <mesh position={[0, 0.07, -0.2]} material={m.tin}>
        <boxGeometry args={[0.3, 0.06, 0.02]} />
      </mesh>
    </group>
  );
}

export function Sot23() {
  const m = mats();
  const legs = useMemo(() => [mtx(-0.095, 0, 0.065), mtx(0.095, 0, 0.065), mtx(0, 0, -0.065, Math.PI)], []);
  return (
    <group>
      <mesh position={[0, 0.02 + 0.05, 0]} material={m.epoxy} castShadow>
        <boxGeometry args={[0.29, 0.1, 0.13]} />
      </mesh>
      <Inst geometry={gullLeg(0.04, 0.04)} material={m.tin} matrices={legs} />
    </group>
  );
}

/* ───────────── connectors (openings face +z) ───────────── */

function Tongue({ w, t, d, y, z = 0, color, contacts, under = false }: { w: number; t: number; d: number; y: number; z?: number; color: THREE.Material | string; contacts: number; under?: boolean }) {
  const m = mats();
  const mat = useMemo(() => (typeof color === "string" ? new THREE.MeshStandardMaterial({ color, roughness: 0.45 }) : color), [color]);
  const mx = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < contacts; i++) {
      const x = (i - (contacts - 1) / 2) * ((w * 0.8) / contacts);
      out.push(mtx(x, y + (under ? -t / 2 - 0.002 : t / 2 + 0.002), z + d * 0.15));
    }
    return out;
  }, [contacts, w, t, d, y, z, under]);
  return (
    <group>
      <mesh position={[0, y, z]} material={mat}>
        <boxGeometry args={[w, t, d]} />
      </mesh>
      {contacts > 0 && <Inst geometry={g(`contact:${((w * 0.4) / contacts).toFixed(3)}:${(d * 0.55).toFixed(3)}`, () => box((w * 0.4) / contacts, 0.004, d * 0.55))} material={m.gold} matrices={mx} shadow={false} />}
    </group>
  );
}

export function UsbC() {
  const m = mats();
  const geo = useMemo(() => shellGeo(rr(new THREE.Shape(), 0.894, 0.32, 0.16), [rr(new THREE.Path(), 0.84, 0.266, 0.133, 0.027)], 0.735), []);
  return (
    <group>
      <mesh geometry={geo} material={m.shell} castShadow receiveShadow />
      <mesh position={[0, 0.16, -0.34]} material={m.cavity}>
        <boxGeometry args={[0.84, 0.27, 0.04]} />
      </mesh>
      <Tongue w={0.66} t={0.07} d={0.55} y={0.16} z={-0.05} color={m.plasticGloss} contacts={12} />
      <Tongue w={0.66} t={0.07} d={0.55} y={0.16} z={-0.05} color={m.plasticGloss} contacts={12} under />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.48, 0.05, -0.15]} material={m.shell} castShadow>
          <boxGeometry args={[0.07, 0.1, 0.18]} />
        </mesh>
      ))}
    </group>
  );
}

export function MicroUsb() {
  const m = mats();
  const geo = useMemo(() => {
    const o = poly(new THREE.Shape(), [[-0.3, 0], [0.3, 0], [0.375, 0.07], [0.375, 0.27], [-0.375, 0.27], [-0.375, 0.07]]);
    const i = poly(new THREE.Path(), [[-0.28, 0.025], [0.28, 0.025], [0.35, 0.085], [0.35, 0.245], [-0.35, 0.245], [-0.35, 0.085]]);
    return shellGeo(o, [i], 0.5);
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={m.shell} castShadow receiveShadow />
      <mesh position={[0, 0.14, -0.23]} material={m.cavity}>
        <boxGeometry args={[0.7, 0.24, 0.03]} />
      </mesh>
      <Tongue w={0.5} t={0.035} d={0.38} y={0.17} z={-0.04} color={m.plasticGloss} contacts={5} under />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.43, 0.012, 0.0]} material={m.shell} castShadow>
          <boxGeometry args={[0.12, 0.024, 0.3]} />
        </mesh>
      ))}
    </group>
  );
}

export function Hdmi({ mini = false }: { mini?: boolean }) {
  const m = mats();
  const W = mini ? 1.05 : 0.66, Hh = mini ? 0.33 : 0.3;
  const geo = useMemo(() => {
    const c = 0.08;
    const o = poly(new THREE.Shape(), [[-W / 2 + c, 0], [W / 2 - c, 0], [W / 2, c], [W / 2, Hh], [-W / 2, Hh], [-W / 2, c]]);
    const t = 0.025;
    const i = poly(new THREE.Path(), [[-W / 2 + c + t, t], [W / 2 - c - t, t], [W / 2 - t, c + t * 0.5], [W / 2 - t, Hh - t], [-W / 2 + t, Hh - t], [-W / 2 + t, c + t * 0.5]]);
    return shellGeo(o, [i], 0.75);
  }, [W, Hh]);
  return (
    <group>
      <mesh geometry={geo} material={m.shell} castShadow receiveShadow />
      <mesh position={[0, Hh / 2, -0.35]} material={m.cavity}>
        <boxGeometry args={[W - 0.05, Hh - 0.05, 0.03]} />
      </mesh>
      <Tongue w={W * 0.72} t={0.045} d={0.55} y={Hh * 0.52} z={-0.05} color={m.plasticGloss} contacts={mini ? 19 : 10} />
      <Tongue w={W * 0.72} t={0.045} d={0.55} y={Hh * 0.52} z={-0.05} color={m.plasticGloss} contacts={mini ? 0 : 9} under />
    </group>
  );
}

export function UsbA({ tongue }: { tongue: string }) {
  const m = mats();
  const W = 1.32, H = 1.56, D = 1.75;
  const holes: [number, number][] = [[0.18, 0.68], [0.9, 1.4]];
  const geo = useMemo(() => shellGeo(poly(new THREE.Shape(), [[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]]), holes.map(([y0, y1]) => poly(new THREE.Path(), [[-0.6, y0], [0.6, y0], [0.6, y1], [-0.6, y1]])), D), []); // eslint-disable-line react-hooks/exhaustive-deps
  const frame = useMemo(() => shellGeo(poly(new THREE.Shape(), [[-W / 2 - 0.06, -0.0], [W / 2 + 0.06, 0], [W / 2 + 0.06, H + 0.06], [-W / 2 - 0.06, H + 0.06]]), holes.map(([y0, y1]) => poly(new THREE.Path(), [[-0.6, y0], [0.6, y0], [0.6, y1], [-0.6, y1]])), 0.03), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      <mesh geometry={geo} material={m.shell} castShadow receiveShadow />
      <mesh geometry={frame} position={[0, 0, D / 2 - 0.015]} material={m.shell} />
      <mesh position={[0, H / 2, -D / 2 + 0.05]} material={m.cavity}>
        <boxGeometry args={[W - 0.05, H - 0.05, 0.05]} />
      </mesh>
      <mesh position={[0, 0.785, 0]} material={m.shellDark}>
        <boxGeometry args={[W - 0.04, 0.2, D - 0.1]} />
      </mesh>
      {holes.map(([, y1], i) => (
        <Tongue key={i} w={1.1} t={0.18} d={1.35} y={y1 - 0.11 - 0.09} z={-0.1} color={tongue} contacts={4} under />
      ))}
    </group>
  );
}

export function Rj45() {
  const m = mats();
  const W = 1.6, H = 1.35, D = 2.1;
  const hole = () => poly(new THREE.Path(), [[-0.48, 0.32], [-0.15, 0.32], [-0.15, 0.2], [0.15, 0.2], [0.15, 0.32], [0.48, 0.32], [0.48, 1.05], [-0.48, 1.05]]);
  const geo = useMemo(() => shellGeo(poly(new THREE.Shape(), [[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]]), [hole()], D), []);  
  const wires = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < 8; i++) out.push(new THREE.Matrix4().compose(new THREE.Vector3(-0.36 + i * 0.103, 0.92, 0.15), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, 0)), new THREE.Vector3(1, 1, 1)));
    return out;
  }, []);
  const leds = useMemo(() => ["#4ade80", "#fbbf24"].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, toneMapped: false })), []);
  return (
    <group>
      <mesh geometry={geo} material={m.shell} castShadow receiveShadow />
      <mesh position={[0, 0.65, -0.3]} material={m.plastic}>
        <boxGeometry args={[0.98, 0.9, 1.4]} />
      </mesh>
      <Inst geometry={g("rjwire", () => box(0.03, 0.012, 0.5))} material={m.gold} matrices={wires} shadow={false} />
      <mesh position={[-0.6, 1.18, D / 2 + 0.005]} material={leds[0]}>
        <boxGeometry args={[0.18, 0.1, 0.02]} />
      </mesh>
      <mesh position={[0.6, 1.18, D / 2 + 0.005]} material={leds[1]}>
        <boxGeometry args={[0.18, 0.1, 0.02]} />
      </mesh>
    </group>
  );
}

export function UsbB() {
  const m = mats();
  const geo = useMemo(() => {
    const o = poly(new THREE.Shape(), [[-0.6, 0], [0.6, 0], [0.6, 1.1], [-0.6, 1.1]]);
    const i = poly(new THREE.Path(), [[-0.43, 0.15], [0.43, 0.15], [0.43, 0.75], [0.3, 0.9], [-0.3, 0.9], [-0.43, 0.75]]);
    return shellGeo(o, [i], 1.6);
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={m.shell} castShadow receiveShadow />
      <mesh position={[0, 0.55, -0.7]} material={m.white}>
        <boxGeometry args={[0.9, 0.8, 0.2]} />
      </mesh>
      <Tongue w={0.42} t={0.3} d={1.0} y={0.52} z={-0.2} color={m.white} contacts={2} />
      <Tongue w={0.42} t={0.3} d={1.0} y={0.52} z={-0.2} color={m.white} contacts={2} under />
    </group>
  );
}

export function Barrel() {
  const m = mats();
  const geo = useMemo(() => {
    const o = poly(new THREE.Shape(), [[-0.45, 0], [0.45, 0], [0.45, 1.1], [-0.45, 1.1]]);
    const i = new THREE.Path();
    i.absarc(0, 0.62, 0.32, 0, Math.PI * 2, true);
    return shellGeo(o, [i], 1.4);
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={m.plastic} castShadow receiveShadow />
      <mesh position={[0, 0.62, -0.55]} material={m.cavity}>
        <boxGeometry args={[0.7, 0.7, 0.05]} />
      </mesh>
      <mesh position={[0, 0.62, -0.1]} rotation={[Math.PI / 2, 0, 0]} material={m.tin}>
        <cylinderGeometry args={[0.1, 0.1, 0.9, 16]} />
      </mesh>
    </group>
  );
}

export function Audio() {
  const m = mats();
  const nozzle = useMemo(() => {
    const o = new THREE.Shape();
    o.absarc(0, 0, 0.3, 0, Math.PI * 2, false);
    const i = new THREE.Path();
    i.absarc(0, 0, 0.18, 0, Math.PI * 2, true);
    o.holes.push(i);
    return new THREE.ExtrudeGeometry(o, { depth: 0.25, bevelEnabled: false, curveSegments: 24 });
  }, []);
  return (
    <group>
      <mesh position={[0, 0.3, -0.1]} material={m.plastic} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.6, 1.2]} />
      </mesh>
      <mesh geometry={nozzle} position={[0, 0.3, 0.5]} material={m.plastic} castShadow />
      <mesh position={[0, 0.3, 0.52]} material={m.cavity}>
        <circleGeometry args={[0.18, 20]} />
      </mesh>
    </group>
  );
}

/* ───────────── small stuff ───────────── */

export function Button({ kind, cap }: { kind: "6mm" | "smd" | "side"; cap: string }) {
  const m = mats();
  const capMat = useMemo(() => new THREE.MeshStandardMaterial({ color: cap, roughness: 0.4 }), [cap]);
  if (kind === "6mm") {
    const legs = [mtx(-0.33, 0.06, -0.2), mtx(0.33, 0.06, -0.2), mtx(-0.33, 0.06, 0.2), mtx(0.33, 0.06, 0.2)];
    return (
      <group>
        <mesh position={[0, 0.17, 0]} material={m.plastic} castShadow receiveShadow>
          <boxGeometry args={[0.6, 0.34, 0.6]} />
        </mesh>
        <mesh position={[0, 0.35, 0]} material={m.shell} castShadow>
          <boxGeometry args={[0.6, 0.02, 0.6]} />
        </mesh>
        <mesh position={[0, 0.36 + 0.08, 0]} material={capMat} castShadow>
          <cylinderGeometry args={[0.17, 0.18, 0.16, 28]} />
        </mesh>
        <Inst geometry={g("btnleg", () => box(0.06, 0.12, 0.08))} material={m.tin} matrices={legs} />
      </group>
    );
  }
  if (kind === "smd") {
    return (
      <group>
        <mesh position={[0, 0.06, 0]} material={m.shell} castShadow receiveShadow>
          <boxGeometry args={[0.45, 0.12, 0.35]} />
        </mesh>
        <mesh position={[0, 0.12 + 0.03, 0]} material={capMat} castShadow>
          <cylinderGeometry args={[0.1, 0.11, 0.06, 24]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.25, 0.01, 0]} material={m.tin}>
            <boxGeometry args={[0.06, 0.02, 0.1]} />
          </mesh>
        ))}
      </group>
    );
  }
  return (
    <group>
      <mesh position={[0, 0.1, 0]} material={m.shell} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.2, 0.28]} />
      </mesh>
      <mesh position={[0, 0.1, 0.19]} material={capMat} castShadow>
        <boxGeometry args={[0.18, 0.1, 0.1]} />
      </mesh>
    </group>
  );
}

export function Led({ color }: { color: string }) {
  const m = mats();
  const glow = useMemo(() => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2, transparent: true, opacity: 0.92, roughness: 0.1, toneMapped: false }), [color]);
  return (
    <group>
      <mesh position={[0, 0.02, 0]} material={m.white}>
        <boxGeometry args={[0.16, 0.04, 0.08]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.07, 0.021, 0]} material={m.tin}>
          <boxGeometry args={[0.025, 0.042, 0.082]} />
        </mesh>
      ))}
      <mesh position={[0, 0.055, 0]} material={glow}>
        <boxGeometry args={[0.11, 0.03, 0.07]} />
      </mesh>
    </group>
  );
}

export function Crystal({ kind }: { kind: "hc49" | "smd" }) {
  const m = mats();
  if (kind === "hc49") {
    return (
      <group>
        <mesh position={[0, 0.02, 0]} material={m.plastic}>
          <boxGeometry args={[1.12, 0.04, 0.47]} />
        </mesh>
        <RoundedBox args={[1.1, 0.36, 0.45]} radius={0.17} smoothness={6} position={[0, 0.04 + 0.18, 0]} material={m.alu} castShadow receiveShadow />
      </group>
    );
  }
  return (
    <group>
      <mesh position={[0, 0.015, 0]} material={m.ceramicLight}>
        <boxGeometry args={[0.32, 0.03, 0.25]} />
      </mesh>
      <mesh position={[0, 0.03 + 0.03, 0]} material={m.alu} castShadow>
        <boxGeometry args={[0.29, 0.06, 0.22]} />
      </mesh>
    </group>
  );
}

export function ElCap() {
  const m = mats();
  const sleeve = useMemo(() => new THREE.MeshStandardMaterial({ color: "#222226", roughness: 0.35 }), []);
  return (
    <group>
      <mesh position={[0, 0.05, 0]} material={m.plastic} castShadow receiveShadow>
        <boxGeometry args={[0.66, 0.1, 0.66]} />
      </mesh>
      <mesh position={[0, 0.1 + 0.28, 0]} material={m.alu} castShadow>
        <cylinderGeometry args={[0.31, 0.31, 0.56, 40]} />
      </mesh>
      {/* polarity stripe */}
      <mesh position={[0, 0.1 + 0.28, 0]} material={sleeve}>
        <cylinderGeometry args={[0.312, 0.312, 0.5, 40, 1, true, Math.PI * 0.75, Math.PI * 0.5]} />
      </mesh>
      {/* vent cross */}
      <mesh position={[0, 0.661, 0]} material={m.shellDark}>
        <boxGeometry args={[0.4, 0.004, 0.025]} />
      </mesh>
      <mesh position={[0, 0.661, 0]} material={m.shellDark}>
        <boxGeometry args={[0.025, 0.004, 0.4]} />
      </mesh>
    </group>
  );
}

export function Inductor({ size, h }: { size: [number, number]; h: number }) {
  const m = mats();
  const top = useMemo(() => new THREE.MeshStandardMaterial({ map: chipLabel(["4R7"], size[0] / size[1], { bg: "#3b3c42", ink: "#9a9aa2", dot: false }), roughness: 0.6 }), [size]);
  const arr = useMemo(() => [m.inductor, m.inductor, top, m.inductor, m.inductor, m.inductor], [m, top]);
  return (
    <group>
      <mesh position={[0, h / 2, 0]} material={arr} castShadow receiveShadow>
        <boxGeometry args={[size[0], h, size[1]]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * size[0]) / 2, 0.02, 0]} material={m.tin}>
          <boxGeometry args={[0.04, 0.04, size[1] * 0.6]} />
        </mesh>
      ))}
    </group>
  );
}

export function Fpc({ len }: { len: number }) {
  const m = mats();
  const contacts = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const n = Math.round(len / 0.05);
    for (let i = 0; i < n; i++) out.push(mtx(-len / 2 + 0.08 + (i * (len - 0.16)) / (n - 1), 0.008, 0.25));
    return out;
  }, [len]);
  return (
    <group>
      <mesh position={[0, 0.06, 0]} material={m.fpc} castShadow receiveShadow>
        <boxGeometry args={[len, 0.12, 0.38]} />
      </mesh>
      <mesh position={[0, 0.14, -0.12]} material={m.plastic} castShadow>
        <boxGeometry args={[len * 0.96, 0.06, 0.14]} />
      </mesh>
      <mesh position={[0, 0.06, 0.12]} material={m.cavity}>
        <boxGeometry args={[len * 0.9, 0.03, 0.15]} />
      </mesh>
      <Inst geometry={g("fpcpin", () => box(0.018, 0.016, 0.08))} material={m.tin} matrices={contacts} shadow={false} />
    </group>
  );
}

export function SdSlot() {
  const m = mats();
  const grooves = useMemo(() => [0, 1, 2, 3, 4].map((i) => mtx(-0.4 + i * 0.2, 0.131, 0.1)), []);
  return (
    <group>
      <mesh position={[0, 0.065, 0]} material={m.shell} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.13, 1.5]} />
      </mesh>
      <mesh position={[0, 0.06, -0.72]} material={m.plastic}>
        <boxGeometry args={[1.4, 0.12, 0.1]} />
      </mesh>
      <Inst geometry={g("sdgroove", () => box(0.02, 0.004, 0.9))} material={m.shellDark} matrices={grooves} shadow={false} />
    </group>
  );
}
