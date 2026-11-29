"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Soft studio lighting with pastel reflections. Built in code, no HDR download.
 * lite = phones: no shadow map, smaller reflection map.
 */
export default function Studio({ lite = false }: { lite?: boolean }) {
  return (
    <>
      <ambientLight intensity={lite ? 0.75 : 0.55} />
      <directionalLight
        position={[5, 12, 7]}
        intensity={1.7}
        castShadow={!lite}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.015}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
      />
      <directionalLight position={[-8, 4, -4]} intensity={0.5} color="#a5b4ff" />
      <Environment resolution={lite ? 64 : 256}>
        {/* bright studio backdrop so metal parts read as silver, not black */}
        <color attach="background" args={["#d9dde8"]} />
        <Lightformer form="rect" intensity={1.2} position={[0, 0, -8]} scale={[30, 12, 1]} color="#f4f6ff" />
        <Lightformer form="rect" intensity={3} position={[0, 6, 4]} scale={[12, 4, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#8b5cf6" />
        <Lightformer form="rect" intensity={2} position={[6, 2, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#5ec8ff" />
        <Lightformer form="ring" intensity={1.5} position={[0, -4, -6]} scale={6} color="#3b5bfd" />
      </Environment>
    </>
  );
}
