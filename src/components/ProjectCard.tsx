"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import type { Project } from "@/data/site";

const statusText: Record<Project["status"], string> = {
  live: "Live",
  building: "Building",
  planned: "Planned",
};

const catColor: Record<Project["category"], string> = {
  web: "from-[#3b5bfd] to-[#5ec8ff]",
  hardware: "from-[#8b5cf6] to-[#3b5bfd]",
  infra: "from-[#5ec8ff] to-[#8b5cf6]",
};

/** spotlight follows the cursor */
function track(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export default function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  return (
    <article onMouseMove={track} className="card group flex h-full flex-col p-6 sm:p-7">
      <div className="relative flex items-center justify-between">
        <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${catColor[p.category]} font-mono text-xs font-bold text-white shadow-lg shadow-[#3b5bfd]/20 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110`}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs text-ink/60">
          {p.status === "live" ? <span className="live-dot" /> : <span className="h-2 w-2 animate-pulse rounded-full bg-violet" />}
          {statusText[p.status]}
        </span>
      </div>

      {/* the title link stretches over the whole card, so tapping anywhere opens the project page */}
      <h3 className="mt-7 text-2xl font-semibold tracking-tight">
        <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:z-[1] after:rounded-[20px] focus-visible:outline-none">
          {p.title}
        </Link>
      </h3>
      <p className="relative mt-2 font-medium text-ink/75">{p.tagline}</p>
      <p className="relative mt-3 text-sm leading-relaxed text-ink/55">{p.description}</p>

      {p.highlight && (
        <p className="relative mt-5 inline-flex items-center gap-2 self-start rounded-full bg-gradient-to-r from-[#3b5bfd]/10 to-[#8b5cf6]/10 px-3 py-1 text-xs font-medium text-blue">
          ✦ {p.highlight}
        </p>
      )}

      <ul className="relative mt-5 flex flex-wrap gap-1.5">
        {p.stack.map((s) => <li key={s} className="chip">{s}</li>)}
      </ul>

      <div className="relative mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-7 text-sm font-medium">
        <span className="inline-flex items-center gap-1 text-blue">
          Read the story <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </span>
        {p.live && (
          <a href={p.live} target="_blank" rel="noreferrer" className="relative z-[2] text-ink/50 transition-colors hover:text-ink">
            Visit ↗
          </a>
        )}
        {p.repo && (
          <a href={p.repo} target="_blank" rel="noreferrer" className="relative z-[2] text-ink/50 transition-colors hover:text-ink">
            Code ↗
          </a>
        )}
      </div>
    </article>
  );
}
