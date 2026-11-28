"use client";

import { Environment, Lightformer } from "@react-three/drei";

/** Soft studio lighting with pastel reflections. Built in code, no HDR download. */
export default function Studio() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[6, 10, 6]} intensity={1.6} castShadow />
      <directionalLight position={[-8, 4, -4]} intensity={0.5} color="#a5b4ff" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 4]} scale={[12, 4, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#8b5cf6" />
        <Lightformer form="rect" intensity={2} position={[6, 2, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#5ec8ff" />
        <Lightformer form="ring" intensity={1.5} position={[0, -4, -6]} scale={6} color="#3b5bfd" />
      </Environment>
    </>
  );
}
