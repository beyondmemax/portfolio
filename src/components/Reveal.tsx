"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  as?: "div" | "section" | "li" | "article";
  dir?: "up" | "left" | "right" | "scale";
  delay?: 0 | 1 | 2 | 3;
  className?: string;
};

/** Fades its children in once they scroll into view. */
export default function Reveal({ children, as: Tag = "div", dir = "up", delay = 0, className = "" }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("visible");
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={`reveal reveal-${dir} ${delay ? `d${delay}` : ""} ${className}`}>
      {children}
    </Tag>
  );
}
