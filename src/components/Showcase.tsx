"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useInView } from "./useInView";
import { useDevice } from "./useDevice";
import { showcase } from "./three/showcaseList";

const ShowcaseScene = dynamic(() => import("./three/ShowcaseScene"), { ssr: false });

/**
 * A tall section with a pinned 3D turntable. Scrolling through it
 * rotates each board to the front, one at a time.
 */
export default function Showcase() {
  const ref = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);
  const inView = useInView(ref);
  const device = useDevice();
  // load the 3D only once the section gets close, then keep it around
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setMounted(true);
        io.disconnect();
      }
    }, { rootMargin: "900px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
      progress.current = p;
      const idx = Math.round(p * (showcase.length - 1));
      setActive((a) => (a === idx ? a : idx));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const b = showcase[active];

  return (
    <section ref={ref} id="hardware" className="relative scroll-mt-0" style={{ height: `${showcase.length * 70 + 60}vh` }}>
      <div className="glow-bg sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
          <div className="blob blob-2 left-[20%] top-[20%] h-[520px] w-[520px] bg-[#8b5cf6]/20" />
          <div className="blob right-[15%] bottom-[5%] h-[480px] w-[480px] bg-[#5ec8ff]/25" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-24 sm:pt-28">
          <p className="eyebrow"><span className="eyebrow-dot" />The bench</p>
          <h2 className="headline mt-4 text-[clamp(2.2rem,5vw,3.5rem)] text-ink">
            Silicon I <span className="grad-text">work with.</span>
          </h2>
        </div>

        <div className="relative flex-1">
          {mounted && device === "desktop" && <ShowcaseScene progress={progress} active={inView} />}
          {mounted && device === "mobile" && <PhoneStage active={active} />}
        </div>

        <div className="relative z-10 mx-auto mb-8 w-full sm:mb-10 max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div key={b.kind} className="swap">
              <p className="font-mono text-xs text-ink/40">
                {String(active + 1).padStart(2, "0")} / {String(showcase.length).padStart(2, "0")}
              </p>
              <h3 className="mt-1 text-2xl font-semibold sm:text-3xl tracking-tight text-ink">{b.label}</h3>
              <p className="text-ink/55">{b.note}</p>
            </div>
            <div className="flex gap-2" aria-hidden>
              {showcase.map((s, i) => (
                <span
                  key={s.kind}
                  className={`h-1.5 w-3 origin-left rounded-full transition-[transform,background-color] duration-500 ${i === active ? "mr-7 scale-x-[3.3] bg-[#5b5cf6]" : "bg-ink/15"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Phones: pre-rendered shots of the same 3D boards, slid and swayed with CSS
 * transforms (GPU-composited), so scrolling stays smooth on any phone.
 */
function PhoneStage({ active }: { active: number }) {
  return (
    <div className="phone-stage absolute inset-0 grid place-items-center">
      {/* soft floor shadow: a plain gradient, no blur filter */}
      <div aria-hidden className="phone-floor [grid-area:1/1]" />
      {showcase.map((b, i) => {
        const off = i - active;
        const near = Math.abs(off) <= 1;
        return (
          <div
            key={b.kind}
            className="phone-slide w-[84%] max-w-[420px] [grid-area:1/1]"
            style={{
              transform: `translate3d(${off * 70}%, 0, 0) scale(${off === 0 ? 1 : 0.72})`,
              opacity: off === 0 ? 1 : near ? 0.3 : 0,
              visibility: near ? "visible" : "hidden",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/boards/${b.kind}.webp`}
              alt={b.label}
              decoding="async"
              className={`mx-auto max-h-[46svh] w-auto max-w-full object-contain ${off === 0 ? "sway" : ""}`}
            />
          </div>
        );
      })}
    </div>
  );
}
