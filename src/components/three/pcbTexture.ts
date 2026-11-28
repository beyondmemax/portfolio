import * as THREE from "three";
import type { BoardSpec, V2 } from "./specs";
import { footprint, throughHoles } from "./footprint";

/*
 * Paints a PCB top layer onto canvases:
 *  - color map: solder mask, copper pour, traces, vias, gold pads, silkscreen
 *  - "ORM" map: R = bump height, G = roughness, B = metalness
 * The same drawing routine runs twice with different palettes so both maps line up.
 */

type Kind = "base" | "pour" | "trace" | "clear" | "via" | "drill" | "gold" | "silk";

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shade(hex: string, amt: number) {
  const c = new THREE.Color(hex);
  c.lerp(new THREE.Color(amt > 0 ? "#ffffff" : "#000000"), Math.abs(amt));
  return "#" + c.getHexString();
}

function palettes(pcb: string): Record<"color" | "orm", Record<Kind, string>> {
  return {
    color: {
      base: pcb,
      pour: shade(pcb, 0.05),
      trace: shade(pcb, 0.11),
      clear: shade(pcb, -0.14),
      via: shade(pcb, 0.15),
      drill: "#0b0b0b",
      gold: "#d8ae5a",
      silk: "#f1f0ea",
    },
    orm: {
      base: "rgb(0,100,0)",
      pour: "rgb(30,100,0)",
      trace: "rgb(70,95,0)",
      clear: "rgb(0,110,0)",
      via: "rgb(80,95,0)",
      drill: "rgb(0,200,0)",
      gold: "rgb(60,50,255)",
      silk: "rgb(120,205,0)",
    },
  };
}

type Ctx = CanvasRenderingContext2D;

function paint(ctx: Ctx, spec: BoardSpec, pal: Record<Kind, string>, S: number, W: number, H: number) {
  const { w, d } = spec;
  const X = (x: number) => (x / w + 0.5) * W;
  const Z = (z: number) => (z / d + 0.5) * H;
  const r = rng(spec.seed);

  const rect = (x: number, z: number, rw: number, rd: number, k: Kind) => {
    ctx.fillStyle = pal[k];
    ctx.fillRect(X(x - rw / 2), Z(z - rd / 2), rw * S, rd * S);
  };
  const circle = (x: number, z: number, rad: number, k: Kind) => {
    ctx.fillStyle = pal[k];
    ctx.beginPath();
    ctx.arc(X(x), Z(z), rad * S, 0, Math.PI * 2);
    ctx.fill();
  };
  const path = (pts: V2[], width: number, k: Kind) => {
    ctx.strokeStyle = pal[k];
    ctx.lineWidth = width * S;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    pts.forEach(([x, z], i) => (i ? ctx.lineTo(X(x), Z(z)) : ctx.moveTo(X(x), Z(z))));
    ctx.stroke();
  };
  /** draw in a part's local frame */
  const local = (at: V2, rot: number, fn: () => void) => {
    ctx.save();
    ctx.translate(X(at[0]), Z(at[1]));
    ctx.rotate((-rot * Math.PI) / 180);
    ctx.translate(-X(0), -Z(0));
    fn();
    ctx.restore();
  };

  /* 1 ── solder mask over bare board */
  ctx.fillStyle = pal.base;
  ctx.fillRect(0, 0, W, H);

  /* 2 ── ground pour with a few voids */
  ctx.fillStyle = pal.pour;
  const m = 0.08;
  ctx.fillRect(X(-w / 2 + m), Z(-d / 2 + m), (w - 2 * m) * S, (d - 2 * m) * S);
  for (let i = 0; i < Math.round(w * d * 0.25); i++) {
    const vw = 0.3 + r() * w * 0.2, vd = 0.2 + r() * d * 0.2;
    rect(-w / 2 + r() * w, -d / 2 + r() * d, vw, vd, "base");
  }
  if (spec.antenna) {
    const [ax, az, aw, ad] = spec.antenna;
    ctx.fillStyle = pal.base;
    ctx.fillRect(X(ax - 0.05), Z(az - 0.05), (aw + 0.1) * S, (ad + 0.1) * S);
  }

  /* 3 ── traces: anchor points on chip edges routed with 45° bends */
  const anchors: V2[] = [];
  const big = spec.parts.filter((p) => ["chip", "lid", "dip", "can", "module", "sot223", "crystal", "inductor"].includes(p.t));
  big.forEach((p) => {
    const [fw, fd] = footprint(p);
    const a = ((p.rot ?? 0) * Math.PI) / 180;
    const n = Math.max(4, Math.round((fw + fd) * 9));
    for (let i = 0; i < n; i++) {
      const side = Math.floor(r() * 4);
      const t = r() - 0.5;
      const lx = side < 2 ? t * fw : (side === 2 ? -1 : 1) * (fw / 2 + 0.03);
      const lz = side >= 2 ? t * fd : (side === 0 ? -1 : 1) * (fd / 2 + 0.03);
      anchors.push([p.at[0] + lx * Math.cos(a) + lz * Math.sin(a), p.at[1] - lx * Math.sin(a) + lz * Math.cos(a)]);
    }
  });
  const holes = throughHoles(spec);
  const targets: V2[] = [...anchors, ...holes.filter((h) => h.kind !== "dip").map((h) => h.at)];
  const route = (a: V2, b: V2): V2[] => {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const sx = Math.sign(dx), sz = Math.sign(dz);
    if (Math.abs(dx) > Math.abs(dz)) {
      const s1 = (Math.abs(dx) - Math.abs(dz)) * (0.2 + r() * 0.6);
      return [a, [a[0] + sx * s1, a[1]], [a[0] + sx * (s1 + Math.abs(dz)), b[1]], b];
    }
    const s1 = (Math.abs(dz) - Math.abs(dx)) * (0.2 + r() * 0.6);
    return [a, [a[0], a[1] + sz * s1], [b[0], a[1] + sz * (s1 + Math.abs(dx))], b];
  };
  const inside = ([x, z]: V2) => Math.abs(x) < w / 2 - 0.06 && Math.abs(z) < d / 2 - 0.06;
  const traces: { pts: V2[]; wid: number }[] = [];
  const count = spec.traces ?? 60;
  for (let i = 0; i < count && anchors.length; i++) {
    const a = anchors[Math.floor(r() * anchors.length)];
    let b: V2;
    const roll = r();
    if (roll < 0.55 && targets.length) b = targets[Math.floor(r() * targets.length)];
    else b = [a[0] + (r() - 0.5) * w * 0.4, a[1] + (r() - 0.5) * d * 0.4];
    if (!inside(a) || !inside(b)) continue;
    const wid = r() < 0.12 ? 0.045 : r() < 0.4 ? 0.022 : 0.014;
    traces.push({ pts: route(a, b), wid });
  }
  // a parallel bus between the two biggest chips (memory bus look)
  if (big.length >= 2) {
    const [p1, p2] = [...big].sort((A, B) => footprint(B)[0] * footprint(B)[1] - footprint(A)[0] * footprint(A)[1]);
    const n = 14;
    for (let i = 0; i < n; i++) {
      const off = (i - n / 2) * 0.035;
      const a: V2 = [p1.at[0] + (p2.at[0] > p1.at[0] ? footprint(p1)[0] / 2 : -footprint(p1)[0] / 2), p1.at[1] + off];
      const b: V2 = [p2.at[0] + (p2.at[0] > p1.at[0] ? -footprint(p2)[0] / 2 : footprint(p2)[0] / 2), p2.at[1] + off * 0.8];
      traces.push({ pts: route(a, b), wid: 0.014 });
    }
  }
  traces.forEach((t) => path(t.pts, t.wid + 0.028, "clear"));
  traces.forEach((t) => path(t.pts, t.wid, "trace"));
  // vias at many trace ends + stitching vias across the pour
  traces.forEach((t) => {
    if (r() < 0.45) {
      const e = t.pts[t.pts.length - 1];
      circle(e[0], e[1], 0.032, "clear");
      circle(e[0], e[1], 0.024, "via");
      circle(e[0], e[1], 0.01, "drill");
    }
  });
  for (let i = 0; i < Math.round(w * d * 5); i++) {
    const x = -w / 2 + 0.15 + r() * (w - 0.3), z = -d / 2 + 0.15 + r() * (d - 0.3);
    circle(x, z, 0.022, "via");
    circle(x, z, 0.009, "drill");
  }

  /* 4 ── antenna meander (copper under mask) */
  if (spec.antenna) {
    const [ax, az, aw, ad] = spec.antenna;
    const pts: V2[] = [];
    const vertical = ad > aw;
    const steps = 7;
    for (let i = 0; i <= steps; i++) {
      if (vertical) {
        const z = az + (i / steps) * ad;
        pts.push([ax + (i % 2 ? aw : 0.02), z], [ax + (i % 2 ? aw : 0.02), z + ad / steps]);
      } else {
        const x = ax + (i / steps) * aw;
        pts.push([x, az + (i % 2 ? ad : 0.02)], [x + aw / steps, az + (i % 2 ? ad : 0.02)]);
      }
    }
    path(pts, 0.04, "trace");
  }

  /* 5 ── exposed gold: holes, castellations, pads, fiducials */
  spec.holes.forEach((h) => {
    circle(h.at[0], h.at[1], h.r + 0.16, "clear");
    circle(h.at[0], h.at[1], h.r + 0.1, "gold");
  });
  holes.forEach((h) => {
    const [x, z] = h.at;
    if (h.kind === "castellated") {
      const len = 0.2;
      const dir = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[(h.edge ?? "n") as "n"] as V2;
      ctx.fillStyle = pal.gold;
      const cx = x + (dir[0] * len) / 2, cz = z + (dir[1] * len) / 2;
      const ww = dir[0] ? len + 0.1 : 0.16, dd = dir[1] ? len + 0.1 : 0.16;
      rect(cx, cz, ww, dd, "gold");
      circle(x, z, 0.085, "gold");
    } else if (h.square) {
      rect(x, z, 0.17, 0.17, "gold");
    } else {
      circle(x, z, h.kind === "dip" ? 0.08 : 0.087, "gold");
    }
  });
  spec.pads?.forEach((p) => (p.round ? circle(p.at[0], p.at[1], p.size[0] / 2, "gold") : rect(p.at[0], p.at[1], p.size[0], p.size[1], "gold")));
  [[-w / 2 + 0.35, -d / 2 + 0.35], [w / 2 - 0.35, d / 2 - 0.35], [w / 2 - 0.35, -d / 2 + 0.6]].forEach(([x, z]) => {
    if (w < 2.5) return;
    circle(x, z, 0.1, "clear");
    circle(x, z, 0.045, "gold");
  });
  // pads under passives and chip legs (slightly bigger than the parts so solder shows)
  spec.passives.forEach((g) => {
    const L = g.size === "0402" ? 0.1 : 0.16, Wd = g.size === "0402" ? 0.05 : 0.08;
    for (let i = 0; i < g.n; i++) {
      local([g.at[0] + g.step[0] * i, g.at[1] + g.step[1] * i], g.rot ?? 0, () => {
        rect(-L / 2 + 0.012, 0, L * 0.32, Wd * 1.25, "gold");
        rect(L / 2 - 0.012, 0, L * 0.32, Wd * 1.25, "gold");
      });
    }
  });
  spec.parts.forEach((p) => {
    if (p.t !== "chip" || !p.legs || p.legs === "none") return;
    const [cw, cd] = p.size;
    const n = p.pins ?? 6;
    local(p.at, p.rot ?? 0, () => {
      const sides = p.legs === "soic" ? [1, 3] : [0, 1, 2, 3];
      sides.forEach((s) => {
        const along = s % 2 === 0 ? cd : cw;
        const pitch = (along * 0.8) / n;
        for (let i = 0; i < n; i++) {
          const t = (i - (n - 1) / 2) * pitch;
          const out = (s % 2 === 0 ? cw : cd) / 2 + (p.legs === "qfn" ? 0.0 : 0.07);
          const [px, pz] = s === 0 ? [-out, t] : s === 2 ? [out, t] : s === 1 ? [t, -out] : [t, out];
          rect(px, pz, s % 2 === 0 ? 0.07 : pitch * 0.55, s % 2 === 0 ? pitch * 0.55 : 0.07, "gold");
        }
      });
    });
  });

  /* 6 ── silkscreen */
  ctx.strokeStyle = pal.silk;
  ctx.fillStyle = pal.silk;
  const lw = Math.max(1, 0.012 * S);
  const outline = (fw: number, fd: number, mark = true) => {
    ctx.lineWidth = lw;
    ctx.strokeRect(X(-fw / 2), Z(-fd / 2), fw * S, fd * S);
    if (mark) {
      ctx.beginPath();
      ctx.arc(X(-fw / 2 - 0.04), Z(-fd / 2 - 0.04), 0.018 * S, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  const text = (s: string, at: V2, size: number, rot = 0, align: CanvasTextAlign = "center") => {
    ctx.save();
    ctx.translate(X(at[0]), Z(at[1]));
    ctx.rotate((-rot * Math.PI) / 180);
    ctx.font = `bold ${Math.max(6, size * S)}px Arial, Helvetica, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = pal.silk;
    ctx.fillText(s, 0, 0);
    ctx.restore();
  };
  spec.parts.forEach((p) => {
    const [fw, fd] = footprint(p);
    const outlined = ["chip", "dip", "button", "crystal", "elcap", "inductor", "sot223", "lid"].includes(p.t);
    if (outlined && !(p.t === "chip" && p.bottom)) {
      local(p.at, p.rot ?? 0, () => {
        if (p.t === "dip") {
          outline(fw, 0.7, false);
          ctx.beginPath();
          ctx.arc(X(-fw / 2), Z(0), 0.07 * S, -Math.PI / 2, Math.PI / 2);
          ctx.stroke();
        } else if (p.t === "elcap") {
          ctx.lineWidth = lw;
          const s = fw / 2 + 0.03, c = 0.14;
          ctx.beginPath();
          ([[-s + c, -s], [s, -s], [s, s], [-s + c, s], [-s, s - c], [-s, -s + c]] as V2[]).forEach(([x, z], i) => (i ? ctx.lineTo(X(x), Z(z)) : ctx.moveTo(X(x), Z(z))));
          ctx.closePath();
          ctx.stroke();
          text("+", [-s - 0.08, -s + 0.05], 0.12);
        } else {
          outline(fw + 0.06, fd + 0.06, p.t === "chip" || p.t === "lid");
        }
      });
    }
    const ref = "ref" in p ? p.ref : undefined;
    if (ref && p.t !== "button") text(ref, [p.at[0] - fw / 2, p.at[1] - fd / 2 - 0.08], 0.06, 0, "left");
    if (ref && p.t === "button" && !spec.silk.some((s) => s.text === ref)) text(ref, [p.at[0], p.at[1] - fd / 2 - 0.1], 0.06);
  });
  spec.silk.forEach((s) => text(s.text, s.at, s.size ?? 0.08, s.rot ?? 0, s.align ?? "center"));
  // header pin-1 brackets
  spec.rows.forEach((row) => {
    if (row.kind === "castellated") return;
    const [x, z] = row.start;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(X(x - 0.16), Z(z + 0.16));
    ctx.lineTo(X(x - 0.16), Z(z - 0.16));
    ctx.lineTo(X(x + 0.16), Z(z - 0.16));
    ctx.stroke();
  });
  // passive designators (tiny)
  let ci = 1, ri = 1;
  spec.passives.forEach((g) => {
    if (g.size !== "0603") return;
    for (let i = 0; i < g.n; i++) {
      const at: V2 = [g.at[0] + g.step[0] * i, g.at[1] + g.step[1] * i];
      text(g.mix === "r" ? `R${ri++}` : `C${ci++}`, [at[0], at[1] + (g.rot ? 0.15 : 0.08)], 0.045);
    }
  });
}

const cache = new Map<string, { map: THREE.CanvasTexture; orm: THREE.CanvasTexture }>();

export function pcbMaps(spec: BoardSpec, pxPerCm: number) {
  const key = `${spec.name}:${pxPerCm}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const S = Math.min(pxPerCm, 2048 / Math.max(spec.w, spec.d));
  const W = Math.round(spec.w * S), H = Math.round(spec.d * S);
  const pals = palettes(spec.pcb);
  const make = (pal: Record<Kind, string>) => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    paint(c.getContext("2d")!, spec, pal, S, W, H);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    return t;
  };
  const map = make(pals.color);
  map.colorSpace = THREE.SRGBColorSpace;
  const orm = make(pals.orm);
  // shape UVs are in board units centered on 0 → remap to 0..1
  [map, orm].forEach((t) => {
    t.repeat.set(1 / spec.w, 1 / spec.d);
    t.offset.set(0.5, 0.5);
  });
  const out = { map, orm };
  cache.set(key, out);
  return out;
}

/** Laser-etched marking for the top of a chip. */
const labelCache = new Map<string, THREE.CanvasTexture>();
export function chipLabel(lines: string[], aspect: number, opts: { bg?: string; ink?: string; dot?: boolean } = {}) {
  const key = `${lines.join("|")}:${aspect.toFixed(2)}:${opts.bg}:${opts.ink}:${opts.dot}`;
  const hit = labelCache.get(key);
  if (hit) return hit;
  const W = 256, H = Math.max(64, Math.round(256 / aspect));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  if (opts.bg) {
    g.fillStyle = opts.bg;
    g.fillRect(0, 0, W, H);
  }
  g.fillStyle = opts.ink ?? "#56565e";
  let fs = Math.min(H / (lines.length + 1.6), 46);
  const fit = () => {
    g.font = `${fs}px "Space Mono", "Courier New", monospace`;
    return Math.max(0, ...lines.map((l) => g.measureText(l).width)) <= W * 0.78;
  };
  while (!fit() && fs > 8) fs -= 1;
  g.textAlign = "center";
  g.textBaseline = "middle";
  lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.15));
  if (opts.dot !== false) {
    g.beginPath();
    g.arc(W * 0.12, H * 0.16, Math.min(W, H) * 0.045, 0, Math.PI * 2);
    g.fillStyle = "rgba(0,0,0,0.55)";
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  labelCache.set(key, t);
  return t;
}
