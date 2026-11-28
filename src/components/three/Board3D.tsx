"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { specs, type BoardKey, type PinRow } from "./specs";

const T = 0.16; // pcb thickness
const GOLD = "#e3b85f";

function pinPositions(rows: PinRow[], kind: PinRow["kind"]) {
  const out: [number, number][] = [];
  rows.filter((r) => r.kind === kind).forEach((r) => {
    for (let i = 0; i < r.n; i++) out.push([r.start[0] + r.step[0] * i, r.start[1] + r.step[1] * i]);
  });
  return out;
}

/** Many identical meshes drawn in one call. */
function Instances({
  points, geometry, material, y,
}: { points: [number, number][]; geometry: THREE.BufferGeometry; material: THREE.Material; y: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    points.forEach(([x, z], i) => {
      m.makeTranslation(x, y, z);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [points, y]);
  if (!points.length) return null;
  return <instancedMesh ref={ref} args={[geometry, material, points.length]} castShadow />;
}

export default function Board3D({ kind }: { kind: BoardKey }) {
  const s = specs[kind];

  const { pads, headers, sockets, mats, geos } = useMemo(() => {
    const gold = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.28 });
    const plastic = new THREE.MeshStandardMaterial({ color: "#15151d", roughness: 0.6 });
    return {
      pads: pinPositions(s.rows, "pad"),
      headers: pinPositions(s.rows, "header"),
      sockets: pinPositions(s.rows, "socket"),
      mats: { gold, plastic },
      geos: {
        pad: new THREE.CylinderGeometry(0.085, 0.085, 0.02, 14),
        pin: new THREE.BoxGeometry(0.06, 0.62, 0.06),
        base: new THREE.BoxGeometry(0.25, 0.25, 0.25),
        socket: new THREE.BoxGeometry(0.252, 0.85, 0.252),
        hole: new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10),
      },
    };
  }, [s]);

  const top = T / 2;

  return (
    <group>
      {/* glossy solder-mask PCB */}
      <RoundedBox args={[s.w, T, s.d]} radius={0.07} smoothness={3} castShadow receiveShadow>
        <meshPhysicalMaterial color={s.pcb} roughness={0.35} clearcoat={1} clearcoatRoughness={0.15} />
      </RoundedBox>

      {s.parts.map((p, i) => (
        <mesh key={i} position={[p.at[0], top + (p.lift ?? 0) + p.size[1] / 2, p.at[1]]} castShadow>
          <boxGeometry args={p.size} />
          <meshStandardMaterial
            color={p.color}
            metalness={p.metal ? 0.9 : 0.1}
            roughness={p.metal ? 0.25 : 0.55}
          />
        </mesh>
      ))}

      {/* castellated / through-hole pads */}
      <Instances points={pads} geometry={geos.pad} material={mats.gold} y={top + 0.01} />
      <Instances points={pads} geometry={geos.hole} material={mats.plastic} y={top + 0.012} />

      {/* male headers: plastic base + gold pin */}
      <Instances points={headers} geometry={geos.base} material={mats.plastic} y={top + 0.125} />
      <Instances points={headers} geometry={geos.pin} material={mats.gold} y={top + 0.42} />

      {/* female sockets */}
      <Instances points={sockets} geometry={geos.socket} material={mats.plastic} y={top + 0.425} />

      {/* mounting holes */}
      {s.holes.map(([x, z], i) => (
        <group key={i} position={[x, top + 0.006, z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.13, 0.27, 24]} />
            <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
            <circleGeometry args={[0.13, 24]} />
            <meshBasicMaterial color="#0d0d12" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
