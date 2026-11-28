"use client";

import { useEffect, useState, type RefObject } from "react";

/** true while the element is on (or near) the screen. Used to pause 3D rendering offscreen. */
export function useInView(ref: RefObject<HTMLElement | null>, margin = "200px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}
