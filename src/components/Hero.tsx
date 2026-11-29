"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { profile } from "@/data/site";
import { useInView } from "./useInView";
import { useDevice } from "./useDevice";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const device = useDevice();

  return (
    <section ref={ref} id="top" className="glow-bg relative flex min-h-[100svh] items-center justify-center overflow-hidden pb-16 pt-28 md:pb-0 md:pt-16">
      {/* pastel gradient blobs */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
        <div className="blob left-[-10%] top-[-10%] h-[560px] w-[560px] bg-[#8b5cf6]/30" />
        <div className="blob blob-2 right-[-8%] top-[10%] h-[520px] w-[520px] bg-[#5ec8ff]/35" />
        <div className="blob blob-3 bottom-[-20%] left-[30%] h-[600px] w-[600px] bg-[#3b5bfd]/20" />
        <div className="dots absolute inset-0" />
      </div>

      {/* 3D boards: desktop only, loaded after the text has painted */}
      {device === "desktop" && (
        <div aria-hidden className="absolute inset-0 fade-in">
          <HeroScene active={inView} />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-6">
        <p className="rise mb-6 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-1.5 text-[0.8rem] text-ink/70 shadow-sm sm:mb-8 sm:text-sm">
          <span className="live-dot" /> Open to internships &amp; part-time roles
        </p>

        <h1 className="headline text-[clamp(2.6rem,8vw,6.5rem)] text-ink">
          {["Full", "stack,"].map((w, i) => (
            <span key={w} className="word mr-[0.22em]" style={{ animationDelay: `${0.05 + i * 0.08}s` }}>
              {w}
            </span>
          ))}
          <br />
          <span className="word grad-text sm:whitespace-nowrap" style={{ animationDelay: "0.22s" }}>down to the&nbsp;silicon.</span>
        </h1>

        <p className="rise mx-auto mt-6 max-w-[34rem] text-[1.02rem] leading-[1.7] text-ink/65 sm:mt-8 sm:text-lg" style={{ animationDelay: "0.35s" }}>
          I&apos;m <span className="font-semibold text-ink">{profile.name}</span>. {profile.intro}
        </p>

        <div className="rise mt-8 sm:mt-10" style={{ animationDelay: "0.45s" }}>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="#work" className="btn-primary">View projects <span aria-hidden>→</span></a>
            <a href={profile.github} target="_blank" rel="noreferrer" className="btn-ghost">GitHub</a>
          </div>
        </div>

        {/* phones get a pre-rendered picture of the boards instead of live 3D */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/boards-hero.webp"
          alt=""
          aria-hidden
          width={640}
          height={418}
          decoding="async"
          className="float-img rise mx-auto mt-10 w-full max-w-[24rem] md:hidden"
          style={{ animationDelay: "0.55s" }}
        />
      </div>

      <a href="#work" aria-label="Scroll down" className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-ink/40 md:flex">
        <span className="mouse"><span /></span>
      </a>
    </section>
  );
}
