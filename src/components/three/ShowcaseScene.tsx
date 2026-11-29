"use client";

import { useRef, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import Board3D from "./Board3D";
import Studio from "./Studio";
import { showcase } from "./showcaseList";
import { specs } from "./specs";

const N = showcase.length;
const R = 7; // turntable radius

/** progress = 0..1 through the pinned section, read every frame (no re-renders) */
function Turntable({ progress, lite }: { progress: RefObject<number>; lite: boolean }) {
  const ring = useRef<THREE.Group>(null);
  const items = useRef<(THREE.Group | null)[]>([]);
  const { viewport } = useThree();
  // phones: let the front board fill most of the screen width
  const fit = Math.min(1, viewport.width / (lite ? 5.8 : 7));

  useFrame((state, dt) => {
    const p = progress.current ?? 0;
    const target = -p * (N - 1) * ((Math.PI * 2) / N);
    const k = 1 - Math.pow(0.0005, dt);
    if (ring.current) ring.current.rotation.y += (target - ring.current.rotation.y) * k;

    const activeF = p * (N - 1);
    items.current.forEach((it, i) => {
      if (!it) return;
      const near = Math.max(0, 1 - Math.abs(activeF - i)); // 1 when this board is in front
      const sp = specs[showcase[i].kind];
      const base = 4.1 / Math.max(sp.w, sp.d); // every board ends up a similar size
      const s = base * fit * (0.65 + near * 0.45);
      it.scale.setScalar(THREE.MathUtils.lerp(it.scale.x, s, k));
      // the front board sways to show itself off; the others turn slowly
      // (the ring itself is rotated by -i*step when this board is in front, so add it back)
      const face = (i * Math.PI * 2) / N;
      const sway = face + Math.sin(state.clock.elapsedTime * 0.7 + i) * 0.5;
      const spin = (it.userData.spin = ((it.userData.spin ?? i) + dt * 0.35) % (Math.PI * 2));
      // shortest way from the current spin angle to the "facing camera" angle
      const diff = Math.atan2(Math.sin(sway - spin), Math.cos(sway - spin));
      it.rotation.y = spin + diff * near;
      it.position.y = Math.sin(state.clock.elapsedTime * 1.2 + i) * 0.15 + near * 0.3;
    });
  });

  return (
    <group position={[0, -0.3, -R]}>
      <group ref={ring}>
        {showcase.map((b, i) => {
          const a = (i / N) * Math.PI * 2;
          return (
            <group key={b.kind} position={[Math.sin(a) * R, 0, Math.cos(a) * R]}>
              <group ref={(el) => { items.current[i] = el; }}>
                <group rotation={[0.85, 0, 0]}>
                  <Board3D kind={b.kind} quality={lite ? 110 : 200} />
                </group>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export default function ShowcaseScene({ progress, active, lite = false }: { progress: RefObject<number>; active: boolean; lite?: boolean }) {
  return (
    <Canvas
      shadows={!lite}
      frameloop={active ? "always" : "never"}
      dpr={lite ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 1.6, 9], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Studio lite={lite} />
      <Turntable progress={progress} lite={lite} />
    </Canvas>
  );
}
