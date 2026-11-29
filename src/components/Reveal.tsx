import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  as?: "div" | "section" | "li" | "article";
  dir?: "up" | "left" | "right" | "scale";
  delay?: 0 | 1 | 2 | 3;
  className?: string;
};

/**
 * Fades its children in when they scroll into view.
 * No React hook here: a tiny inline script in the layout watches `.reveal`
 * elements, so content appears right away instead of waiting for the JS bundle.
 */
export default function Reveal({ children, as: Tag = "div", dir = "up", delay = 0, className = "" }: Props) {
  return <Tag className={`reveal reveal-${dir} ${delay ? `d${delay}` : ""} ${className}`}>{children}</Tag>;
}
