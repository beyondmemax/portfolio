// Board "recipes". Units are centimeters, modeled on the real boards' layouts.
// x = width (left → right), z = depth (back → front). Board top surface is y = 0.
// rot = rotation in degrees around the vertical axis. For ports, 0° means the
// opening faces +z (the front edge), 90° faces +x, -90° faces -x, 180° faces -z.

export type V2 = [number, number];

export type Part =
  | { t: "chip"; at: V2; rot?: number; size: V2; h: number; legs?: "qfn" | "qfp" | "soic" | "none"; pins?: number; label?: string[]; ref?: string; bottom?: boolean }
  | { t: "dip"; at: V2; rot?: number; pins: number; label?: string[]; ref?: string }
  | { t: "lid"; at: V2; rot?: number; size: number; label?: string[]; ref?: string }
  | { t: "can"; at: V2; rot?: number; size: V2; h: number; label?: string[] }
  | { t: "module"; at: V2; rot?: number; spec: BoardSpec }
  | { t: "usbc" | "microusb" | "microhdmi" | "minihdmi" | "usbb" | "barrel" | "audio" | "rj45"; at: V2; rot?: number; bottom?: boolean }
  | { t: "usba"; at: V2; rot?: number; tongue: string }
  | { t: "button"; at: V2; rot?: number; cap: string; kind: "6mm" | "smd" | "side"; ref?: string }
  | { t: "led"; at: V2; rot?: number; color: string; ref?: string }
  | { t: "crystal"; at: V2; rot?: number; kind: "hc49" | "smd"; ref?: string }
  | { t: "elcap"; at: V2; rot?: number; ref?: string }
  | { t: "inductor"; at: V2; rot?: number; size: V2; h: number; ref?: string }
  | { t: "fpc"; at: V2; rot?: number; len: number }
  | { t: "sdslot"; at: V2; rot?: number; bottom?: boolean }
  | { t: "sot223"; at: V2; rot?: number; ref?: string }
  | { t: "sot23"; at: V2; rot?: number };

export type PinRow = {
  start: V2;
  n: number;
  step: V2;
  kind: "male" | "female" | "hole" | "castellated";
  /** for castellated rows: which edge the half-pads run to */
  edge?: "n" | "s" | "e" | "w";
};

export type Passives = { at: V2; n: number; step: V2; size: "0402" | "0603"; rot?: 0 | 90; mix?: "r" | "c" | "mix" };

export type Silk = { text: string; at: V2; size?: number; rot?: number; align?: "left" | "center" | "right" };

export type BoardSpec = {
  name: string;
  w: number;
  d: number;
  radius: number;
  pcb: string;
  seed: number;
  holes: { at: V2; r: number }[];
  rows: PinRow[];
  parts: Part[];
  passives: Passives[];
  silk: Silk[];
  /** extra exposed gold pads (test points, debug pads) */
  pads?: { at: V2; size: V2; round?: boolean }[];
  /** antenna meander drawn as copper (x, z, width, height) */
  antenna?: [number, number, number, number];
  traces?: number;
  /** board thickness, default 0.16 */
  thick?: number;
};

export type BoardKey = "pico" | "esp32" | "sbc" | "uno" | "zero";

const pins = (start: V2, n: number, step: V2, kind: PinRow["kind"], edge?: PinRow["edge"]): PinRow => ({ start, n, step, kind, edge });
const P = 0.254;

/* ── ESP32-WROOM module (sits on the devkit) ── */
const wroom: BoardSpec = {
  name: "wroom",
  w: 1.8,
  d: 2.55,
  radius: 0.03,
  pcb: "#16213f",
  seed: 7,
  holes: [],
  rows: [
    pins([-0.9, -0.45], 14, [0, 0.127], "castellated", "w"),
    pins([0.9, -0.45], 14, [0, 0.127], "castellated", "e"),
    pins([-0.6, 1.275], 10, [0.127, 0], "castellated", "s"),
  ],
  parts: [{ t: "can", at: [0, 0.4], size: [1.62, 1.72], h: 0.22, label: ["ESP32-WROOM-32E", "", "Wi-Fi · BLE · 4MB"] }],
  passives: [],
  silk: [],
  antenna: [-0.8, -1.22, 1.6, 0.5],
  traces: 0,
  thick: 0.08,
};

export const specs: Record<BoardKey, BoardSpec> = {
  /* ── RP2040 board, 51 × 21 mm ── */
  pico: {
    name: "RP2040 board",
    w: 5.1,
    d: 2.1,
    radius: 0.05,
    pcb: "#1e7a46",
    seed: 11,
    holes: [
      { at: [-2.31, -0.57], r: 0.105 },
      { at: [-2.31, 0.57], r: 0.105 },
      { at: [2.31, -0.57], r: 0.105 },
      { at: [2.31, 0.57], r: 0.105 },
    ],
    rows: [pins([-2.413, -0.889], 20, [P, 0], "castellated", "n"), pins([-2.413, 0.889], 20, [P, 0], "castellated", "s")],
    parts: [
      { t: "microusb", at: [-2.42, 0], rot: -90 },
      { t: "chip", at: [0.1, 0], rot: 45, size: [0.7, 0.7], h: 0.09, legs: "qfn", pins: 14, label: ["RP2-B2", "21/24", "P6XN95.00"], ref: "U1" },
      { t: "chip", at: [1.15, 0.12], size: [0.53, 0.53], h: 0.08, legs: "soic", pins: 4, label: ["W25Q16JV", "IQ 2204"], ref: "U3" },
      { t: "crystal", at: [0.95, -0.52], kind: "smd", ref: "Y1" },
      { t: "button", at: [-1.42, -0.32], kind: "smd", cap: "#f4f4f2", ref: "SW1" },
      { t: "led", at: [-1.95, 0.5], color: "#38e86a", ref: "D1" },
      { t: "inductor", at: [-1.15, 0.38], size: [0.3, 0.3], h: 0.15, ref: "L1" },
      { t: "chip", at: [-0.75, 0.42], size: [0.22, 0.22], h: 0.06, legs: "qfn", pins: 3, ref: "U2" },
      { t: "sot23", at: [-0.65, -0.5] },
    ],
    passives: [
      { at: [-0.45, -0.25], n: 4, step: [0, 0.15], size: "0402", mix: "c" },
      { at: [0.62, 0.42], n: 4, step: [0.13, 0], size: "0402", rot: 90, mix: "mix" },
      { at: [-0.3, 0.55], n: 3, step: [0.13, 0], size: "0402", rot: 90, mix: "c" },
      { at: [0.55, -0.35], n: 3, step: [0.13, 0], size: "0402", rot: 90, mix: "r" },
      { at: [1.65, -0.25], n: 3, step: [0, 0.15], size: "0402", mix: "mix" },
      { at: [-1.6, 0.2], n: 2, step: [0.15, 0], size: "0603", rot: 90, mix: "c" },
    ],
    pads: [
      { at: [2.38, -0.2], size: [0.1, 0.1] },
      { at: [2.38, 0], size: [0.1, 0.1] },
      { at: [2.38, 0.2], size: [0.1, 0.1] },
      { at: [-0.3, -0.62], size: [0.07, 0.07], round: true },
      { at: [1.7, 0.55], size: [0.07, 0.07], round: true },
      { at: [0.45, 0.68], size: [0.07, 0.07], round: true },
    ],
    silk: [
      { text: "BOOTSEL", at: [-1.42, -0.6], size: 0.07 },
      { text: "LED", at: [-1.95, 0.64], size: 0.06 },
      { text: "DEBUG", at: [2.16, 0], size: 0.06, rot: -90 },
      { text: "1", at: [-2.413, -0.68], size: 0.06 },
      { text: "20", at: [2.413, -0.68], size: 0.06 },
      { text: "40", at: [-2.413, 0.68], size: 0.06 },
      { text: "21", at: [2.413, 0.68], size: 0.06 },
      { text: "RP2040 DEV BOARD", at: [0.35, 0.68], size: 0.06 },
      { text: "GP0 GP1 GND GP2 GP3 GP4 GP5 GND GP6 GP7", at: [-1.27, -0.72], size: 0.028 },
      { text: "VBUS VSYS GND 3V3_EN 3V3 VREF GP28 GND GP27 GP26", at: [-1.27, 0.72], size: 0.026 },
    ],
    traces: 70,
  },

  /* ── ESP32 devkit, 28 × 54 mm ── */
  esp32: {
    name: "ESP32 devkit",
    w: 2.8,
    d: 5.4,
    radius: 0.06,
    pcb: "#1c1c24",
    seed: 23,
    holes: [],
    rows: [pins([-1.143, -1.4], 15, [0, P], "hole"), pins([1.143, -1.4], 15, [0, P], "hole")],
    parts: [
      { t: "module", at: [0, -1.48], spec: wroom },
      { t: "microusb", at: [0, 2.48], rot: 0 },
      { t: "button", at: [-0.88, 2.3], kind: "side", cap: "#1d1d22", ref: "EN" },
      { t: "button", at: [0.88, 2.3], kind: "side", cap: "#1d1d22", ref: "BOOT" },
      { t: "chip", at: [0, 1.45], size: [0.5, 0.5], h: 0.09, legs: "qfn", pins: 7, label: ["CP2102N", "A02"], ref: "U2" },
      { t: "sot223", at: [-0.2, 0.55], rot: 90, ref: "U3" },
      { t: "sot23", at: [0.55, 0.95], rot: 90 },
      { t: "sot23", at: [0.55, 1.95], rot: 90 },
      { t: "led", at: [-0.55, 1.95], color: "#ff3b3b", ref: "D1" },
      { t: "chip", at: [-0.55, 1.45], size: [0.18, 0.32], h: 0.08, legs: "none", ref: "D2" },
    ],
    passives: [
      { at: [0.45, 0.35], n: 3, step: [0, 0.14], size: "0603", mix: "c" },
      { at: [-0.65, 0.95], n: 3, step: [0.16, 0], size: "0402", rot: 90, mix: "r" },
      { at: [0.45, 1.3], n: 3, step: [0, 0.13], size: "0402", mix: "mix" },
      { at: [-0.4, 2.05], n: 2, step: [0.14, 0], size: "0402", rot: 90, mix: "r" },
      { at: [0.3, 2.05], n: 2, step: [0.14, 0], size: "0402", rot: 90, mix: "c" },
    ],
    silk: [
      { text: "EN", at: [-0.88, 2.0], size: 0.08 },
      { text: "BOOT", at: [0.88, 2.0], size: 0.08 },
      { text: "3V3 EN VP VN 34 35 32 33 25 26 27 14 12 GND 13", at: [-0.93, 0.38], size: 0.045, rot: 90 },
      { text: "GND 23 22 TX RX 21 GND 19 18 5 17 16 4 0 2", at: [0.93, 0.38], size: 0.045, rot: 90 },
      { text: "ESP32 DEVKIT V1", at: [0, 0.18], size: 0.08 },
      { text: "CH1", at: [-0.55, 2.12], size: 0.04 },
    ],
    traces: 55,
  },

  /* ── Credit-card SBC, 85 × 56 mm ── */
  sbc: {
    name: "SBC",
    w: 8.5,
    d: 5.6,
    radius: 0.3,
    pcb: "#1f6b3f",
    seed: 31,
    holes: [
      { at: [-3.85, -2.45], r: 0.137 },
      { at: [-3.85, 2.45], r: 0.137 },
      { at: [1.95, -2.45], r: 0.137 },
      { at: [1.95, 2.45], r: 0.137 },
    ],
    rows: [pins([-3.413, -2.47], 20, [P, 0], "male"), pins([-3.413, -2.216], 20, [P, 0], "male"), pins([2.05, -1.95], 2, [P, 0], "male"), pins([2.05, -1.696], 2, [P, 0], "male")],
    parts: [
      { t: "lid", at: [-1.75, 0.25], size: 1.55, label: ["SoC", "", "4× A72  1.8GHz"], ref: "U1" },
      { t: "chip", at: [0.1, 0.35], rot: 90, size: [1.2, 1.0], h: 0.1, legs: "none", label: ["LPDDR4", "", "4GB  3200"], ref: "U2" },
      { t: "can", at: [-3.05, -1.05], size: [1.05, 1.25], h: 0.16, label: ["", "Wi-Fi / BT"] },
      { t: "chip", at: [2.25, -0.75], size: [0.7, 0.7], h: 0.08, legs: "qfn", pins: 12, label: ["GbE", "PHY"], ref: "U5" },
      { t: "chip", at: [2.25, 0.85], size: [0.6, 0.6], h: 0.08, legs: "qfn", pins: 10, label: ["USB3", "HUB"], ref: "U6" },
      { t: "chip", at: [-2.9, 0.95], size: [0.55, 0.55], h: 0.08, legs: "qfn", pins: 10, label: ["PMIC"], ref: "U3" },
      { t: "chip", at: [0.55, -0.9], size: [0.4, 0.4], h: 0.08, legs: "qfn", pins: 6, label: ["EEPROM"], ref: "U4" },
      { t: "inductor", at: [-2.15, 1.55], size: [0.32, 0.32], h: 0.18, ref: "L1" },
      { t: "inductor", at: [-3.0, 1.75], size: [0.32, 0.32], h: 0.18, ref: "L2" },
      { t: "inductor", at: [-1.7, 1.75], size: [0.25, 0.25], h: 0.14, ref: "L3" },
      { t: "rj45", at: [3.45, -1.78], rot: 90 },
      { t: "usba", at: [3.62, 0.08], rot: 90, tongue: "#2f62e8" },
      { t: "usba", at: [3.62, 1.88], rot: 90, tongue: "#1a1a1d" },
      { t: "usbc", at: [-3.13, 2.62], rot: 0 },
      { t: "microhdmi", at: [-1.65, 2.66], rot: 0 },
      { t: "microhdmi", at: [-0.3, 2.66], rot: 0 },
      { t: "audio", at: [1.15, 2.38], rot: 0 },
      { t: "fpc", at: [0.25, 1.75], len: 2.0 },
      { t: "fpc", at: [-3.95, -0.1], rot: 90, len: 2.0 },
      { t: "led", at: [-4.05, 1.85], color: "#ff3b3b", ref: "D1" },
      { t: "led", at: [-4.05, 2.05], color: "#38e86a", ref: "D2" },
      { t: "sdslot", at: [-3.55, 0.1], rot: -90, bottom: true },
      { t: "crystal", at: [1.25, -0.45], kind: "smd", ref: "Y1" },
      { t: "crystal", at: [1.55, 0.95], kind: "smd", ref: "Y2" },
      { t: "sot23", at: [-0.6, 1.5] },
      { t: "sot23", at: [-0.4, -1.4] },
    ],
    passives: [
      { at: [-2.75, -0.35], n: 7, step: [0.14, 0], size: "0402", rot: 90, mix: "c" },
      { at: [-0.75, -0.55], n: 6, step: [0, 0.14], size: "0402", mix: "c" },
      { at: [-0.75, 0.55], n: 5, step: [0, 0.14], size: "0402", mix: "mix" },
      { at: [-2.55, 0.95], n: 4, step: [0, 0.14], size: "0603", mix: "c" },
      { at: [-1.5, 1.3], n: 6, step: [0.14, 0], size: "0402", rot: 90, mix: "mix" },
      { at: [0.85, -0.4], n: 4, step: [0, 0.13], size: "0402", mix: "r" },
      { at: [2.85, -0.8], n: 5, step: [0, 0.13], size: "0402", mix: "mix" },
      { at: [1.7, -0.8], n: 4, step: [0, 0.13], size: "0402", mix: "c" },
      { at: [2.85, 0.65], n: 4, step: [0, 0.13], size: "0402", mix: "c" },
      { at: [1.7, 1.35], n: 4, step: [0.14, 0], size: "0402", rot: 90, mix: "r" },
      { at: [-0.2, -1.4], n: 5, step: [0.14, 0], size: "0402", rot: 90, mix: "mix" },
      { at: [0.6, 2.1], n: 4, step: [0.14, 0], size: "0402", rot: 90, mix: "c" },
      { at: [-2.3, 2.15], n: 3, step: [0.14, 0], size: "0603", rot: 90, mix: "c" },
      { at: [-1.1, -1.75], n: 6, step: [0.15, 0], size: "0402", rot: 90, mix: "r" },
    ],
    pads: [
      { at: [0.9, -1.7], size: [0.08, 0.08], round: true },
      { at: [1.1, -1.7], size: [0.08, 0.08], round: true },
      { at: [-2.2, -1.85], size: [0.08, 0.08], round: true },
      { at: [-1.2, 2.25], size: [0.08, 0.08], round: true },
      { at: [1.45, 2.0], size: [0.08, 0.08], round: true },
      { at: [-3.4, 0.6], size: [0.08, 0.08], round: true },
    ],
    antenna: [-3.95, -1.85, 0.25, 1.2],
    silk: [
      { text: "J8", at: [-3.75, -2.35], size: 0.12 },
      { text: "GPIO", at: [1.75, -2.35], size: 0.1 },
      { text: "1", at: [-3.413, -2.0], size: 0.08 },
      { text: "PoE", at: [2.17, -1.45], size: 0.09 },
      { text: "CAMERA", at: [0.25, 1.4], size: 0.09 },
      { text: "DISPLAY", at: [-3.6, -0.1], size: 0.09, rot: 90 },
      { text: "HDMI0", at: [-1.65, 2.2], size: 0.08 },
      { text: "HDMI1", at: [-0.3, 2.2], size: 0.08 },
      { text: "POWER IN", at: [-3.13, 2.12], size: 0.08 },
      { text: "A/V", at: [1.15, 1.85], size: 0.08 },
      { text: "PWR", at: [-3.75, 1.85], size: 0.06, align: "left" },
      { text: "ACT", at: [-3.75, 2.05], size: 0.06, align: "left" },
      { text: "Single Board Computer 4GB", at: [-0.55, -1.4], size: 0.1, align: "left" },
      { text: "© 2026 MB", at: [0.7, 1.2], size: 0.07 },
      { text: "USB 3.0", at: [2.75, 0.08], size: 0.07, rot: 90 },
      { text: "USB 2.0", at: [2.75, 1.88], size: 0.07, rot: 90 },
    ],
    traces: 160,
  },

  /* ── ATmega dev board, 68.6 × 53.3 mm ── */
  uno: {
    name: "ATmega board",
    w: 6.86,
    d: 5.33,
    radius: 0.1,
    pcb: "#0f6f9c",
    seed: 41,
    holes: [
      { at: [-1.95, 2.4], r: 0.16 },
      { at: [-2.07, -2.42], r: 0.16 },
      { at: [3.15, -1.0], r: 0.16 },
      { at: [3.15, 1.78], r: 0.16 },
    ],
    rows: [
      pins([-0.95, -2.41], 10, [P, 0], "female"),
      pins([1.81, -2.41], 8, [P, 0], "female"),
      pins([-0.75, 2.41], 8, [P, 0], "female"),
      pins([1.53, 2.41], 6, [P, 0], "female"),
      pins([3.0, 0.15], 3, [0, P], "male"),
      pins([3.254, 0.15], 3, [0, P], "male"),
      pins([-1.95, -1.75], 3, [0, P], "male"),
      pins([-1.696, -1.75], 3, [0, P], "male"),
    ],
    parts: [
      { t: "dip", at: [1.2, 0.95], pins: 14, label: ["ATMEGA328P-PU", "", "2148"], ref: "U1" },
      { t: "usbb", at: [-3.0, -1.15], rot: -90 },
      { t: "barrel", at: [-3.05, 1.9], rot: -90 },
      { t: "chip", at: [-1.0, -1.4], size: [0.5, 0.5], h: 0.09, legs: "qfn", pins: 8, label: ["16U2", "MU"], ref: "U3" },
      { t: "crystal", at: [-0.25, -0.55], kind: "hc49", ref: "Y1" },
      { t: "crystal", at: [1.1, -0.35], kind: "smd", ref: "Y2" },
      { t: "button", at: [-2.4, -2.1], kind: "6mm", cap: "#d7262f", ref: "RESET" },
      { t: "elcap", at: [-2.0, 1.05], ref: "C1" },
      { t: "elcap", at: [-1.3, 1.05], ref: "C2" },
      { t: "sot223", at: [-2.05, 1.85], ref: "U2" },
      { t: "sot23", at: [-0.6, 1.4] },
      { t: "sot23", at: [-0.6, 1.85] },
      { t: "chip", at: [0.15, 1.5], size: [0.3, 0.18], h: 0.08, legs: "soic", pins: 4, ref: "U5" },
      { t: "led", at: [0.15, -1.45], color: "#ffcc33", ref: "L" },
      { t: "led", at: [0.15, -1.15], color: "#ffcc33", ref: "TX" },
      { t: "led", at: [0.15, -0.85], color: "#ffcc33", ref: "RX" },
      { t: "led", at: [2.55, 1.6], color: "#38e86a", ref: "ON" },
      { t: "chip", at: [-2.1, -0.4], size: [0.4, 0.22], h: 0.07, legs: "none", ref: "F1" },
    ],
    passives: [
      { at: [-1.55, -0.75], n: 4, step: [0.16, 0], size: "0603", rot: 90, mix: "mix" },
      { at: [-0.5, -1.0], n: 3, step: [0, 0.16], size: "0603", mix: "c" },
      { at: [0.55, -0.1], n: 5, step: [0.18, 0], size: "0603", rot: 90, mix: "mix" },
      { at: [2.2, -0.2], n: 3, step: [0, 0.16], size: "0603", mix: "r" },
      { at: [0.55, -1.45], n: 3, step: [0, 0.3], size: "0603", mix: "r" },
      { at: [2.3, 1.6], n: 1, step: [0, 0], size: "0603", mix: "r" },
      { at: [-1.4, 1.75], n: 3, step: [0.16, 0], size: "0603", rot: 90, mix: "c" },
    ],
    silk: [
      { text: "DIGITAL (PWM~)", at: [0.9, -1.98], size: 0.13 },
      { text: "AREF GND 13 12 ~11 ~10 ~9 8", at: [0.2, -2.18], size: 0.065 },
      { text: "7 ~6 ~5 4 ~3 2 TX→1 RX←0", at: [2.7, -2.18], size: 0.065 },
      { text: "POWER", at: [0.13, 1.98], size: 0.11 },
      { text: "ANALOG IN", at: [2.17, 1.98], size: 0.11 },
      { text: "IOREF RESET 3V3 5V GND GND VIN", at: [0.13, 2.18], size: 0.055 },
      { text: "A0 A1 A2 A3 A4 A5", at: [2.17, 2.18], size: 0.065 },
      { text: "ICSP", at: [3.4, -0.1], size: 0.08, rot: 90 },
      { text: "ICSP2", at: [-1.82, -1.95], size: 0.07 },
      { text: "RESET", at: [-2.4, -2.5], size: 0.08 },
      { text: "L", at: [-0.08, -1.45], size: 0.08 },
      { text: "TX", at: [-0.1, -1.15], size: 0.08 },
      { text: "RX", at: [-0.1, -0.85], size: 0.08 },
      { text: "ON", at: [2.55, 1.38], size: 0.08 },
      { text: "OPEN HARDWARE · REV3", at: [1.2, 0.2], size: 0.1 },
      { text: "MADE IN QUEENS", at: [2.3, 1.15], size: 0.08 },
    ],
    traces: 110,
  },

  /* ── Zero-size SBC, 65 × 30 mm ── */
  zero: {
    name: "Zero SBC",
    w: 6.5,
    d: 3.0,
    radius: 0.3,
    pcb: "#141518",
    seed: 53,
    holes: [
      { at: [-2.9, -1.15], r: 0.137 },
      { at: [-2.9, 1.15], r: 0.137 },
      { at: [2.9, -1.15], r: 0.137 },
      { at: [2.9, 1.15], r: 0.137 },
    ],
    rows: [pins([-2.413, -1.27], 20, [P, 0], "hole"), pins([-2.413, -1.016], 20, [P, 0], "hole")],
    parts: [
      { t: "chip", at: [-0.45, 0.25], size: [1.15, 1.15], h: 0.12, legs: "none", label: ["H618", "", "QUAD A53"], ref: "U1" },
      { t: "chip", at: [0.95, 0.25], size: [1.0, 0.8], h: 0.1, legs: "none", label: ["LPDDR4", "", "2GB"], ref: "U2" },
      { t: "can", at: [-2.0, 0.3], size: [0.95, 0.9], h: 0.14, label: ["", "WiFi5 BT5"] },
      { t: "chip", at: [2.1, -0.25], size: [0.45, 0.45], h: 0.08, legs: "qfn", pins: 8, label: ["PMU"], ref: "U3" },
      { t: "minihdmi", at: [-1.9, 1.24], rot: 0 },
      { t: "usbc", at: [0.55, 1.2], rot: 0 },
      { t: "usbc", at: [1.6, 1.2], rot: 0 },
      { t: "fpc", at: [3.0, 0.25], rot: 90, len: 1.1 },
      { t: "sdslot", at: [-2.75, 0.15], rot: -90, bottom: true },
      { t: "inductor", at: [2.15, 0.45], size: [0.25, 0.25], h: 0.13, ref: "L1" },
      { t: "inductor", at: [2.55, 0.45], size: [0.25, 0.25], h: 0.13, ref: "L2" },
      { t: "led", at: [-3.0, 0.5], color: "#38e86a", ref: "D1" },
      { t: "sot23", at: [-0.1, -0.65] },
    ],
    passives: [
      { at: [-1.25, -0.4], n: 5, step: [0, 0.13], size: "0402", mix: "c" },
      { at: [-0.85, -0.55], n: 6, step: [0.13, 0], size: "0402", rot: 90, mix: "c" },
      { at: [0.5, -0.45], n: 6, step: [0.13, 0], size: "0402", rot: 90, mix: "mix" },
      { at: [1.65, -0.25], n: 4, step: [0, 0.13], size: "0402", mix: "c" },
      { at: [2.55, -0.25], n: 3, step: [0, 0.13], size: "0402", mix: "r" },
      { at: [-0.9, 0.95], n: 5, step: [0.13, 0], size: "0402", rot: 90, mix: "mix" },
      { at: [2.2, 0.85], n: 4, step: [0.13, 0], size: "0402", rot: 90, mix: "c" },
    ],
    pads: [
      { at: [-0.4, -0.75], size: [0.08, 0.08], round: true },
      { at: [2.75, 0.85], size: [0.08, 0.08], round: true },
      { at: [-2.55, 0.95], size: [0.08, 0.08], round: true },
    ],
    antenna: [-3.05, -0.7, 0.4, 0.45],
    silk: [
      { text: "1", at: [-2.62, -1.27], size: 0.07 },
      { text: "40", at: [2.68, -1.016], size: 0.07 },
      { text: "GPIO", at: [0.0, -0.76], size: 0.07 },
      { text: "HDMI", at: [-1.9, 0.75], size: 0.07 },
      { text: "PWR", at: [0.55, 0.75], size: 0.07 },
      { text: "OTG", at: [1.6, 0.75], size: 0.07 },
      { text: "Zero 2W", at: [-0.5, 1.05], size: 0.1 },
    ],
    traces: 120,
  },
};
