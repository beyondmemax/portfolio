import type { BoardKey } from "./specs";

export const showcase: { kind: BoardKey; label: string; note: string }[] = [
  { kind: "pico", label: "RP2040 / Pico", note: "GPIO, PIO & sensors" },
  { kind: "sbc", label: "Raspberry Pi", note: "CM4 aquarium control for SPARC" },
  { kind: "esp32", label: "ESP32", note: "Wi-Fi + Bluetooth microcontroller" },
  { kind: "zero", label: "Orange Pi Zero 2W", note: "Block Buddy's brain" },
  { kind: "uno", label: "ATmega board", note: "Where every SPARC member starts" },
];
