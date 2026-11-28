"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { profile } from "@/data/site";
import { useInView } from "./useInView";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);

  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden pt-16">
      {/* animated pastel gradient blobs */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="blob left-[-10%] top-[-10%] h-[560px] w-[560px] bg-[#8b5cf6]/30" />
        <div className="blob blob-2 right-[-8%] top-[10%] h-[520px] w-[520px] bg-[#5ec8ff]/35" />
        <div className="blob blob-3 bottom-[-20%] left-[30%] h-[600px] w-[600px] bg-[#3b5bfd]/20" />
        <div className="dots absolute inset-0" />
      </div>

      {/* 3D boards */}
      <div aria-hidden className="absolute inset-0 fade-in" style={{ animationDelay: "0.4s" }}>
        <HeroScene active={inView} />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
        <p className="rise mb-8 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-4 py-1.5 text-sm text-ink/70 shadow-sm backdrop-blur">
          <span className="live-dot" /> {profile.location} · open to internships
        </p>

        <h1 className="headline text-[clamp(2.8rem,8vw,6.5rem)] text-ink">
          {["I", "build", "things"].map((w, i) => (
            <span key={w} className="word mr-[0.22em]" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
              {w}
            </span>
          ))}
          <br />
          <span className="word mr-[0.22em]" style={{ animationDelay: "0.34s" }}>that</span>
          <span className="word grad-text" style={{ animationDelay: "0.42s" }}>actually&nbsp;run.</span>
        </h1>

        <p className="rise mx-auto mt-8 max-w-xl text-lg leading-relaxed text-ink/60" style={{ animationDelay: "0.65s" }}>
          I&apos;m <span className="font-semibold text-ink">{profile.name}</span>. {profile.intro}
        </p>

        <div className="rise mt-10" style={{ animationDelay: "0.8s" }}>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="#work" className="btn-primary">View projects <span aria-hidden>→</span></a>
            <a href={profile.github} target="_blank" rel="noreferrer" className="btn-ghost">GitHub</a>
          </div>
        </div>
      </div>

      <a href="#work" aria-label="Scroll down" className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-ink/40">
        <span className="mouse"><span /></span>
      </a>
    </section>
  );
}
