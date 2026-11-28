// Geometry recipes for each dev board. Units ≈ centimeters.
// x = width (left/right), z = depth (front/back). Parts sit on top of the PCB.

export type Part = {
  at: [number, number]; // x, z center
  size: [number, number, number]; // w, h, d
  color: string;
  metal?: boolean;
  lift?: number; // extra height above the board
};

export type PinRow = {
  start: [number, number];
  n: number;
  step: [number, number];
  kind: "header" | "pad" | "socket";
};

export type BoardSpec = {
  name: string;
  w: number;
  d: number;
  pcb: string;
  parts: Part[];
  rows: PinRow[];
  holes: [number, number][];
};

const BLACK = "#15151d";
const METAL = "#c9ced8";
const WHITE = "#f4f5fa";

export type BoardKey = "pico" | "esp32" | "sbc" | "uno" | "zero";

export const specs: Record<BoardKey, BoardSpec> = {
  pico: {
    name: "RP2040 / Pico",
    w: 5.1,
    d: 2.1,
    pcb: "#3b5bfd",
    rows: [
      { start: [-2.41, -0.92], n: 20, step: [0.254, 0], kind: "pad" },
      { start: [-2.41, 0.92], n: 20, step: [0.254, 0], kind: "pad" },
    ],
    holes: [],
    parts: [
      { at: [-2.45, 0], size: [0.6, 0.28, 0.78], color: METAL, metal: true },
      { at: [0.25, 0], size: [0.7, 0.09, 0.7], color: BLACK },
      { at: [1.25, 0], size: [0.42, 0.1, 0.55], color: BLACK },
      { at: [-1.35, -0.42], size: [0.42, 0.28, 0.32], color: WHITE },
      { at: [-0.85, 0.42], size: [0.32, 0.12, 0.2], color: METAL, metal: true },
      { at: [-1.8, 0.45], size: [0.1, 0.05, 0.06], color: "#4ade80" },
    ],
  },
  esp32: {
    name: "ESP32",
    w: 2.8,
    d: 5.4,
    pcb: "#1f2147",
    rows: [
      { start: [-1.27, -1.0], n: 15, step: [0, 0.254], kind: "pad" },
      { start: [1.27, -1.0], n: 15, step: [0, 0.254], kind: "pad" },
    ],
    holes: [],
    parts: [
      { at: [0, -1.55], size: [1.8, 0.3, 1.75], color: METAL, metal: true },
      { at: [0, -2.4], size: [1.8, 0.04, 0.5], color: "#d9b46a", metal: true },
      { at: [0, 1.0], size: [0.6, 0.15, 0.5], color: BLACK },
      { at: [0, 1.75], size: [0.5, 0.12, 0.4], color: BLACK },
      { at: [-0.8, 2.3], size: [0.35, 0.22, 0.3], color: METAL, metal: true },
      { at: [0.8, 2.3], size: [0.35, 0.22, 0.3], color: METAL, metal: true },
      { at: [0, 2.62], size: [0.8, 0.3, 0.55], color: METAL, metal: true },
    ],
  },
  sbc: {
    name: "Raspberry Pi",
    w: 8.5,
    d: 5.6,
    pcb: "#7c5cff",
    rows: [
      { start: [-2.6, -2.5], n: 20, step: [0.254, 0], kind: "header" },
      { start: [-2.6, -2.25], n: 20, step: [0.254, 0], kind: "header" },
    ],
    holes: [[-3.85, -2.45], [-3.85, 2.45], [1.95, -2.45], [1.95, 2.45]],
    parts: [
      { at: [-0.6, 0.2], size: [1.5, 0.16, 1.5], color: METAL, metal: true },
      { at: [1.0, 0.2], size: [1.0, 0.1, 1.3], color: BLACK },
      { at: [-2.6, -0.9], size: [1.2, 0.14, 0.9], color: METAL, metal: true },
      { at: [3.7, -1.85], size: [1.75, 1.35, 1.3], color: METAL, metal: true },
      { at: [3.7, -0.1], size: [1.75, 1.45, 1.3], color: METAL, metal: true },
      { at: [3.6, 1.8], size: [2.1, 1.3, 1.55], color: METAL, metal: true },
      { at: [-3.2, 2.6], size: [0.9, 0.32, 0.75], color: METAL, metal: true },
      { at: [-2.0, 2.65], size: [0.7, 0.3, 0.7], color: METAL, metal: true },
      { at: [-1.0, 2.65], size: [0.7, 0.3, 0.7], color: METAL, metal: true },
      { at: [0.4, 2.45], size: [0.6, 0.55, 1.0], color: BLACK },
      { at: [-1.8, 1.0], size: [0.25, 0.5, 2.0], color: WHITE },
      { at: [1.0, 1.9], size: [2.0, 0.5, 0.25], color: WHITE },
    ],
  },
  uno: {
    name: "ATmega board",
    w: 6.86,
    d: 5.33,
    pcb: "#4cc3ff",
    rows: [
      { start: [-1.4, -2.45], n: 18, step: [0.254, 0], kind: "socket" },
      { start: [-0.6, 2.45], n: 14, step: [0.254, 0], kind: "socket" },
    ],
    holes: [[-1.95, 2.4], [3.15, -1.05], [3.15, 1.75]],
    parts: [
      { at: [-3.25, -1.35], size: [1.6, 1.1, 1.2], color: METAL, metal: true },
      { at: [-3.1, 1.75], size: [1.4, 1.1, 0.9], color: BLACK },
      { at: [1.2, 0.9], size: [3.5, 0.4, 0.75], color: BLACK, lift: 0.12 },
      { at: [-1.4, -0.4], size: [0.55, 0.08, 0.55], color: BLACK },
      { at: [-0.4, 0.2], size: [0.6, 0.2, 0.22], color: METAL, metal: true },
      { at: [2.7, -1.7], size: [0.4, 0.25, 0.4], color: METAL, metal: true },
      { at: [-1.9, 1.2], size: [0.35, 0.5, 0.35], color: BLACK },
      { at: [-1.4, 1.2], size: [0.35, 0.5, 0.35], color: BLACK },
    ],
  },
  zero: {
    name: "Orange Pi Zero 2W",
    w: 6.5,
    d: 3.0,
    pcb: "#2a2f45",
    rows: [
      { start: [-2.41, -1.25], n: 20, step: [0.254, 0], kind: "pad" },
      { start: [-2.41, -1.0], n: 20, step: [0.254, 0], kind: "pad" },
    ],
    holes: [[-2.9, -1.15], [-2.9, 1.15], [2.9, -1.15], [2.9, 1.15]],
    parts: [
      { at: [-0.2, 0.35], size: [1.1, 0.14, 1.1], color: METAL, metal: true },
      { at: [1.1, 0.35], size: [0.9, 0.1, 0.9], color: BLACK },
      { at: [-1.7, 0.35], size: [0.9, 0.12, 0.8], color: METAL, metal: true },
      { at: [-2.2, 1.4], size: [0.9, 0.3, 0.5], color: METAL, metal: true },
      { at: [0.6, 1.42], size: [0.75, 0.26, 0.45], color: METAL, metal: true },
      { at: [1.6, 1.42], size: [0.75, 0.26, 0.45], color: METAL, metal: true },
      { at: [2.75, 0.2], size: [1.1, 0.12, 1.1], color: "#3a3f55" },
    ],
  },
};
