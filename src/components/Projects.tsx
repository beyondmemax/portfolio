"use client";

import { useState } from "react";
import { projects, type Category, type Status } from "@/data/site";
import ProjectCard from "./ProjectCard";
import Reveal from "./Reveal";

type Filter = "all" | Category | Status;

const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "building", label: "In progress" },
  { key: "web", label: "Web" },
  { key: "hardware", label: "Hardware" },
  { key: "infra", label: "Infra" },
];

export default function Projects() {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = projects.filter((p) => filter === "all" || p.category === filter || p.status === filter);

  return (
    <section id="work" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="eyebrow mb-4"><span className="eyebrow-dot" />Selected work</p>
            <h2 className="headline text-[clamp(2.2rem,5vw,3.5rem)]">
              Projects
              <br />
              <span className="grad-text">at a glance.</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                aria-pressed={filter === f.key}
                className={`rounded-full px-4 py-2 text-sm transition-all duration-300 ${
                  filter === f.key
                    ? "bg-gradient-to-r from-[#3b5bfd] to-[#8b5cf6] text-white shadow-lg shadow-[#3b5bfd]/25"
                    : "bg-white/70 text-ink/60 hover:bg-white hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:mt-14 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((p, i) => (
            <Reveal key={filter + p.slug} delay={(i % 3) as 0 | 1 | 2} className="h-full">
              <ProjectCard project={p} index={projects.indexOf(p)} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
