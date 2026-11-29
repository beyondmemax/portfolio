"use client";

import { useEffect, useRef, useState } from "react";
import { projects, hackathons } from "@/data/site";
import Reveal from "./Reveal";

const tech = ["Next.js", "React", "Firebase", "Vercel", "Python", "Docker", "Linux", "Raspberry Pi", "ESP32", "RP2040", "Twilio", "Tailscale", "PWAs", "PC Builds"];

/** counts from 0 up to n when it scrolls into view */
function CountUp({ n }: { n: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - start) / 1200);
        setV(Math.round(n * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [n]);
  return <span ref={ref}>{v}</span>;
}

export default function Stats() {
  const stats = [
    { n: projects.filter((p) => p.status === "live").length, label: "Projects live" },
    { n: projects.filter((p) => p.status === "building").length, label: "Projects in the works" },
    { n: hackathons.filter((h) => h.awards?.length).length, label: "Hackathons won" },
    { n: 5, label: "Boards worked with" },
  ];
  return (
    <section className="relative py-12 sm:py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-6 md:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={(i % 4) as 0 | 1 | 2 | 3} className="card h-full p-5 sm:p-6">
            <div className="font-mono text-[0.7rem] uppercase tracking-[0.15em] text-ink/50">{s.label}</div>
            <div className="headline grad-text mt-3 text-5xl"><CountUp n={s.n} /></div>
          </Reveal>
        ))}
      </div>

      <div className="mt-14 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
        <div className="ribbon flex w-max gap-3">
          {[...tech, ...tech].map((t, i) => (
            <span key={i} className="rounded-full border border-ink/10 bg-white/60 px-5 py-2 text-sm text-ink/60">
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
