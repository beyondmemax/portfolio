import { experience, education } from "@/data/site";
import Reveal from "./Reveal";

export default function Experience() {
  return (
    <section id="experience" className="relative py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-16 px-6 lg:grid-cols-[1.8fr_1fr]">
        <div>
          <Reveal>
            <p className="eyebrow mb-4"><span className="eyebrow-dot" />Experience</p>
            <h2 className="headline text-[clamp(2.2rem,5vw,3.5rem)]">
              Where I&apos;ve <span className="grad-text">worked.</span>
            </h2>
          </Reveal>

          {/* timeline */}
          <ol className="relative mt-12 ml-3 border-l-2 border-transparent [border-image:linear-gradient(#3b5bfd,#5ec8ff,#8b5cf6)_1]">
            {experience.map((r, i) => (
              <Reveal as="li" key={r.title + r.org} delay={(i % 3) as 0 | 1 | 2} className="relative pb-10 pl-8 last:pb-0">
                <span className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-[3px] border-bg bg-gradient-to-br from-[#3b5bfd] to-[#8b5cf6] shadow" />
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-ink/40">{r.dates}</p>
                <h3 className="mt-1 text-lg font-semibold">
                  {r.title} <span className="font-normal text-ink/50">· {r.org}</span>
                </h3>
                <p className="mt-1 text-sm text-ink/55">{r.blurb}</p>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal dir="right" className="lg:pt-36">
          <p className="eyebrow mb-6"><span className="eyebrow-dot" />Education</p>
          <div className="space-y-4">
            {education.map((e) => (
              <div key={e.school} className="card p-6">
                <p className="font-mono text-xs uppercase tracking-[0.15em] text-violet">{e.date}</p>
                <p className="mt-3 text-lg font-semibold">{e.school}</p>
                <p className="text-sm text-ink/55">{e.detail}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
