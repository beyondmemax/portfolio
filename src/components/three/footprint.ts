import type { BoardSpec, Part, V2 } from "./specs";

/** Approximate footprint (w along local x, d along local z) of each part type. */
export function footprint(p: Part): V2 {
  switch (p.t) {
    case "chip":
      return [p.size[0] + (p.legs === "qfp" ? 0.16 : 0), p.size[1] + (p.legs === "qfp" || p.legs === "soic" ? 0.16 : 0)];
    case "dip":
      return [p.pins * 0.254 + 0.05, 0.86];
    case "lid":
      return [p.size + 0.15, p.size + 0.15];
    case "can":
      return p.size;
    case "module":
      return [p.spec.w, p.spec.d];
    case "usbc":
      return [0.9, 0.75];
    case "microusb":
      return [0.78, 0.55];
    case "microhdmi":
      return [0.68, 0.75];
    case "minihdmi":
      return [1.1, 0.75];
    case "usba":
      return [1.35, 1.75];
    case "rj45":
      return [1.6, 2.1];
    case "usbb":
      return [1.2, 1.6];
    case "barrel":
      return [0.9, 1.4];
    case "audio":
      return [0.7, 1.4];
    case "button":
      return p.kind === "6mm" ? [0.62, 0.62] : p.kind === "smd" ? [0.45, 0.35] : [0.4, 0.3];
    case "led":
      return [0.16, 0.08];
    case "crystal":
      return p.kind === "hc49" ? [1.1, 0.45] : [0.32, 0.25];
    case "elcap":
      return [0.66, 0.66];
    case "inductor":
      return p.size;
    case "fpc":
      return [p.len, 0.42];
    case "sdslot":
      return [1.4, 1.5];
    case "sot223":
      return [0.65, 0.7];
    case "sot23":
      return [0.29, 0.25];
  }
}

const P = 0.254;

/** Positions (board coords) where a pin passes through the board. */
export function throughHoles(spec: BoardSpec): { at: V2; r: number; square?: boolean; kind: string; edge?: string }[] {
  const out: { at: V2; r: number; square?: boolean; kind: string; edge?: string }[] = [];
  spec.rows.forEach((row) => {
    for (let i = 0; i < row.n; i++) {
      out.push({
        at: [row.start[0] + row.step[0] * i, row.start[1] + row.step[1] * i],
        r: row.kind === "castellated" ? 0.045 : 0.05,
        square: i === 0 && row.kind !== "castellated",
        kind: row.kind,
        edge: row.edge,
      });
    }
  });
  spec.parts.forEach((p) => {
    if (p.t !== "dip") return;
    const a = ((p.rot ?? 0) * Math.PI) / 180;
    const c = Math.cos(a), s = Math.sin(a);
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < p.pins; i++) {
        const lx = (i - (p.pins - 1) / 2) * P;
        const lz = side * 0.381;
        out.push({ at: [p.at[0] + lx * c + lz * s, p.at[1] - lx * s + lz * c], r: 0.04, square: i === 0 && side === 1, kind: "dip" });
      }
    }
  });
  return out;
}
