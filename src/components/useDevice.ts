"use client";

import { useEffect, useState } from "react";

/**
 * null until we know (avoids loading 3D during the first paint),
 * then "mobile" for phones / small screens, "desktop" otherwise.
 */
export function useDevice() {
  const [device, setDevice] = useState<"mobile" | "desktop" | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px), (pointer: coarse) and (max-width: 1024px)");
    const set = () => setDevice(mq.matches ? "mobile" : "desktop");
    // wait until the browser is idle so text paints before any 3D work starts
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const id = ric(set);
    mq.addEventListener("change", set);
    return () => {
      (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
      mq.removeEventListener("change", set);
    };
  }, []);
  return device;
}
