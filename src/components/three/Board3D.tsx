"use client";

import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { specs, type BoardKey, type BoardSpec, type Part } from "./specs";
import { throughHoles } from "./footprint";
import { pcbMaps } from "./pcbTexture";
import {
  mats, Inst, mtx,
  Chip, Dip, Lid, Can, Sot223, Sot23,
  UsbC, MicroUsb, Hdmi, UsbA, Rj45, UsbB, Barrel, Audio,
  Button, Led, Crystal, ElCap, Inductor, Fpc, SdSlot,
} from "./parts";

const P = 0.254;

/** The bare board: rounded outline with real drilled holes, textured top & bottom. */
function Pcb({ spec, quality }: { spec: BoardSpec; quality: number }) {
  const T = spec.thick ?? 0.16;
  const geo = useMemo(() => {
    const { w, d, radius: r } = spec;
    const s = new THREE.Shape();
    const x0 = -w / 2, y0 = -d / 2;
    s.moveTo(x0 + r, y0);
    s.lineTo(x0 + w - r, y0);
    s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
    s.lineTo(x0 + w, y0 + d - r);
    s.quadraticCurveTo(x0 + w, y0 + d, x0 + w - r, y0 + d);
    s.lineTo(x0 + r, y0 + d);
    s.quadraticCurveTo(x0, y0 + d, x0, y0 + d - r);
    s.lineTo(x0, y0 + r);
    s.quadraticCurveTo(x0, y0, x0 + r, y0);
    // shape y = -world z (the shape is laid flat below)
    const hole = (x: number, z: number, rad: number) => {
      const h = new THREE.Path();
      h.absarc(x, -z, rad, 0, Math.PI * 2, true);
      s.holes.push(h);
    };
    spec.holes.forEach((h) => hole(h.at[0], h.at[1], h.r));
    throughHoles(spec).forEach((h) => hole(h.at[0], h.at[1], h.r));
    const g = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); // lay flat: extrusion goes up (+y), top face at y = T
    g.translate(0, -T, 0); // top surface at y = 0
    return g;
  }, [spec, T]);

  const [top, edge] = useMemo(() => {
    const { map, orm } = pcbMaps(spec, quality);
    const face = new THREE.MeshStandardMaterial({
      map,
      roughnessMap: orm,
      metalnessMap: orm,
      bumpMap: orm,
      bumpScale: 0.6,
      roughness: 1,
      metalness: 1,
    });
    const side = new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.pcb).lerp(new THREE.Color("#c9b98a"), 0.55), roughness: 0.7 });
    return [face, side];
  }, [spec, quality]);

  return <mesh geometry={geo} material={[top, edge]} castShadow receiveShadow />;
}

/** Header pins, sockets and the solder joints on the back. */
function Pins({ spec }: { spec: BoardSpec }) {
  const m = mats();
  const T = spec.thick ?? 0.16;
  const data = useMemo(() => {
    const male: THREE.Matrix4[] = [], female: THREE.Matrix4[] = [], joints: THREE.Matrix4[] = [];
    spec.rows.forEach((row) => {
      for (let i = 0; i < row.n; i++) {
        const x = row.start[0] + row.step[0] * i, z = row.start[1] + row.step[1] * i;
        if (row.kind === "male") male.push(mtx(x, 0, z));
        if (row.kind === "female") female.push(mtx(x, 0, z));
        if (row.kind === "male" || row.kind === "female") joints.push(mtx(x, -T, z));
      }
    });
    throughHoles(spec).filter((h) => h.kind === "dip").forEach((h) => joints.push(mtx(h.at[0], -T, h.at[1])));
    return { male, female, joints };
  }, [spec, T]);

  const geos = useMemo(
    () => ({
      base: new THREE.BoxGeometry(P - 0.008, 0.25, P - 0.008).translate(0, 0.125, 0),
      pin: new THREE.BoxGeometry(0.064, 0.88 + T + 0.3, 0.064).translate(0, (0.88 - T - 0.3) / 2, 0),
      tip: new THREE.ConeGeometry(0.045, 0.05, 4).rotateY(Math.PI / 4).translate(0, 0.905, 0),
      sock: new THREE.BoxGeometry(P - 0.004, 0.85, P - 0.004).translate(0, 0.425, 0),
      sockHole: new THREE.BoxGeometry(0.1, 0.004, 0.1).translate(0, 0.851, 0),
      sockLeg: new THREE.BoxGeometry(0.05, 0.3, 0.025).translate(0, -T - 0.15, 0),
      joint: new THREE.ConeGeometry(0.075, 0.07, 14).rotateX(Math.PI).translate(0, -0.035, 0),
    }),
    [T],
  );

  return (
    <group>
      <Inst geometry={geos.base} material={m.plastic} matrices={data.male} />
      <Inst geometry={geos.pin} material={m.gold} matrices={data.male} />
      <Inst geometry={geos.tip} material={m.gold} matrices={data.male} />
      <Inst geometry={geos.sock} material={m.plastic} matrices={data.female} />
      <Inst geometry={geos.sockHole} material={m.cavity} matrices={data.female} shadow={false} />
      <Inst geometry={geos.sockLeg} material={m.tin} matrices={data.female} />
      <Inst geometry={geos.joint} material={m.tin} matrices={data.joints} />
    </group>
  );
}

/** 0402 / 0603 resistors and capacitors, all instanced. */
function PassiveParts({ spec }: { spec: BoardSpec }) {
  const m = mats();
  const data = useMemo(() => {
    let seed = spec.seed * 97;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const res: THREE.Matrix4[] = [], cap: THREE.Matrix4[] = [], ends: THREE.Matrix4[] = [];
    spec.passives.forEach((g) => {
      const big = g.size === "0603";
      const L = big ? 0.16 : 0.1, W = big ? 0.08 : 0.05, H = big ? 0.045 : 0.035;
      for (let i = 0; i < g.n; i++) {
        const x = g.at[0] + g.step[0] * i, z = g.at[1] + g.step[1] * i;
        const ry = g.rot === 90 ? Math.PI / 2 : 0;
        const isR = g.mix === "r" || (g.mix === "mix" && rand() < 0.5);
        (isR ? res : cap).push(mtx(x, H / 2, z, ry, L * 0.7, H, W));
        const c = Math.cos(ry), s = Math.sin(ry);
        [-1, 1].forEach((e) => ends.push(mtx(x + c * e * L * 0.41, (H + 0.004) / 2, z - s * e * L * 0.41, ry, L * 0.18, H + 0.004, W + 0.004)));
      }
    });
    return { res, cap, ends };
  }, [spec]);
  const unit = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  return (
    <group>
      <Inst geometry={unit} material={m.resistor} matrices={data.res} />
      <Inst geometry={unit} material={m.ceramicTan} matrices={data.cap} />
      <Inst geometry={unit} material={m.tin} matrices={data.ends} />
    </group>
  );
}

function render(p: Part, quality: number): ReactNode {
  switch (p.t) {
    case "chip": return <Chip size={p.size} h={p.h} legs={p.legs} pins={p.pins} label={p.label} />;
    case "dip": return <Dip pins={p.pins} label={p.label} />;
    case "lid": return <Lid size={p.size} label={p.label} />;
    case "can": return <Can size={p.size} h={p.h} label={p.label} />;
    case "module": return <group position={[0, p.spec.thick ?? 0.16, 0]}><BoardFromSpec spec={p.spec} quality={quality} /></group>;
    case "usbc": return <UsbC />;
    case "microusb": return <MicroUsb />;
    case "microhdmi": return <Hdmi />;
    case "minihdmi": return <Hdmi mini />;
    case "usba": return <UsbA tongue={p.tongue} />;
    case "rj45": return <Rj45 />;
    case "usbb": return <UsbB />;
    case "barrel": return <Barrel />;
    case "audio": return <Audio />;
    case "button": return <Button kind={p.kind} cap={p.cap} />;
    case "led": return <Led color={p.color} />;
    case "crystal": return <Crystal kind={p.kind} />;
    case "elcap": return <ElCap />;
    case "inductor": return <Inductor size={p.size} h={p.h} />;
    case "fpc": return <Fpc len={p.len} />;
    case "sdslot": return <SdSlot />;
    case "sot223": return <Sot223 />;
    case "sot23": return <Sot23 />;
  }
}

export function BoardFromSpec({ spec, quality = 160 }: { spec: BoardSpec; quality?: number }) {
  const T = spec.thick ?? 0.16;
  return (
    <group>
      <Pcb spec={spec} quality={quality} />
      <Pins spec={spec} />
      <PassiveParts spec={spec} />
      {spec.parts.map((p, i) => {
        const ry = ((p.rot ?? 0) * Math.PI) / 180;
        const bottom = "bottom" in p && p.bottom;
        return bottom ? (
          <group key={i} position={[p.at[0], -T, p.at[1]]} rotation={[Math.PI, 0, 0]}>
            <group rotation={[0, -ry, 0]}>{render(p, quality)}</group>
          </group>
        ) : (
          <group key={i} position={[p.at[0], 0, p.at[1]]} rotation={[0, ry, 0]}>
            {render(p, quality)}
          </group>
        );
      })}
    </group>
  );
}

/** quality = texture pixels per cm (hero uses less, the showcase more) */
export default function Board3D({ kind, quality = 160 }: { kind: BoardKey; quality?: number }) {
  return <BoardFromSpec spec={specs[kind]} quality={quality} />;
}
