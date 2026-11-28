"use client";

import { useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import Board3D from "./Board3D";
import Studio from "./Studio";
import type { BoardKey } from "./specs";

// where each board sits, as fractions of the visible area
const layout: { kind: BoardKey; fx: number; fy: number; z: number; rot: [number, number, number]; s: number }[] = [
  { kind: "sbc", fx: -0.37, fy: 0.24, z: -1.5, rot: [0.95, 0.35, -0.15], s: 0.85 },
  { kind: "pico", fx: 0.37, fy: 0.3, z: 0, rot: [1.1, -0.4, 0.25], s: 0.95 },
  { kind: "esp32", fx: 0.4, fy: -0.24, z: -0.5, rot: [0.9, -0.3, -0.35], s: 0.9 },
  { kind: "uno", fx: -0.39, fy: -0.26, z: 0, rot: [1.0, 0.45, 0.2], s: 0.8 },
  { kind: "zero", fx: 0.27, fy: -0.43, z: -2.5, rot: [1.2, 0.1, 0.05], s: 0.75 },
];

function Boards({ reduced }: { reduced: boolean }) {
  const { viewport } = useThree();
  const group = useRef<THREE.Group>(null);
  const items = useRef<(THREE.Group | null)[]>([]);
  const mobile = viewport.width < 9;
  const scale = mobile ? 0.24 : Math.min(0.55, (viewport.width / 16) * 0.48);

  useFrame((state, dt) => {
    const t = reduced ? 0 : Math.min(1.5, window.scrollY / window.innerHeight);
    const g = group.current;
    if (!g) return;
    // gently follow the mouse
    const k = 1 - Math.pow(0.001, dt);
    g.rotation.y += (state.pointer.x * 0.18 - g.rotation.y) * k;
    g.rotation.x += (-state.pointer.y * 0.1 - g.rotation.x) * k;
    // scatter outward + spin as you scroll
    items.current.forEach((it, i) => {
      if (!it) return;
      const L = layout[i];
      const fx = mobile ? L.fx * 1.3 : L.fx;
      const fy = mobile ? L.fy * 1.35 : L.fy;
      it.position.x = fx * viewport.width * (1 + t * 0.9);
      it.position.y = fy * viewport.height * (1 + t * 0.6) + t * 1.5;
      it.rotation.z = L.rot[2] + t * (i % 2 ? 1.2 : -1.2);
    });
  });

  return (
    <group ref={group}>
      {layout.map((L, i) => (
        <group key={L.kind} ref={(el) => { items.current[i] = el; }} position={[0, 0, L.z]}>
          <Float speed={reduced ? 0 : 1.4} rotationIntensity={reduced ? 0 : 0.6} floatIntensity={reduced ? 0 : 1.2}>
            <group rotation={[L.rot[0], L.rot[1], 0]} scale={L.s * scale}>
              <Board3D kind={L.kind} quality={90} />
            </group>
          </Float>
        </group>
      ))}
    </group>
  );
}

export default function HeroScene({ active }: { active: boolean }) {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <Canvas
      shadows
      frameloop={active ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 16], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: "none" }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
    >
      <Studio />
      <Boards reduced={reduced} />
    </Canvas>
  );
}
