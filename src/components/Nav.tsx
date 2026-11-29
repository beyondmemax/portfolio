"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { profile } from "@/data/site";

const links = [
  { href: "/#work", label: "Work" },
  { href: "/#hardware", label: "Hardware" },
  { href: "/#hackathons", label: "Hackathons" },
  { href: "/#experience", label: "Experience" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav
        className={`flex w-full max-w-5xl items-center justify-between rounded-full border px-3 py-2 pl-6 transition-all duration-500 ${
          scrolled
            ? "border-white/80 bg-white/95 shadow-[0_8px_30px_-12px_rgb(15_18_34_/_0.18)] md:bg-white/75 md:backdrop-blur-xl"
            : "border-transparent bg-transparent"
        }`}
      >
        <Link href="/" className="font-mono text-sm font-bold tracking-[0.14em]">
          {profile.short}
          <span className="grad-text">.</span>
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="rounded-full px-4 py-2 text-sm text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/#contact" className="btn-primary !px-5 !py-2 !text-sm">Contact</Link>
      </nav>
    </header>
  );
}
