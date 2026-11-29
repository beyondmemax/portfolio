import { hackathons } from "@/data/site";
import Link from "next/link";
import Reveal from "./Reveal";

export default function Hackathons() {
  return (
    <section id="hackathons" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="eyebrow mb-4"><span className="eyebrow-dot" />Hackathons</p>
          <h2 className="headline text-[clamp(2.2rem,5vw,3.5rem)]">
            48 hours.
            <br />
            <span className="grad-text">One working demo.</span>
          </h2>
        </Reveal>

        <div className="mt-14 space-y-6">
          {hackathons.map((h) => (
            <Reveal key={h.name + h.date} dir="scale">
              <article className="card grid gap-6 overflow-hidden p-6 sm:gap-8 sm:p-8 md:grid-cols-[1fr_1.6fr] md:p-12">
                <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-[#5ec8ff]/40 to-[#8b5cf6]/30 blur-3xl" />
                <div className="relative">
                  <span className="rounded-full bg-ink px-3 py-1 font-mono text-xs text-white">{h.date}</span>
                  <h3 className="mt-5 text-2xl font-semibold tracking-tight">{h.name}</h3>
                  <p className="mt-1 text-ink/55">{h.event}</p>
                  {h.team && (
                    <p className="mt-6 text-sm text-ink/55">
                      Team <span className="font-semibold text-ink">{h.team}</span>
                    </p>
                  )}
                </div>
                <div className="relative">
                  <h4 className="headline grad-text text-4xl sm:text-5xl">{h.project}</h4>
                  {h.awards && h.awards.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {h.awards.map((a) => (
                        <li key={a} className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3b5bfd] to-[#8b5cf6] px-3 py-1 text-xs font-semibold text-white shadow-md shadow-[#3b5bfd]/25">
                          <span aria-hidden>🏆</span> {a}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="eyebrow mt-3">My part · {h.role}</p>
                  <p className="mt-5 leading-relaxed text-ink/65">{h.description}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-1.5">
                    {h.stack.map((s) => <span key={s} className="chip">{s}</span>)}
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link href="/projects/cropaganda" className="btn-primary !px-5 !py-2.5 !text-sm">Read the story <span aria-hidden>→</span></Link>
                    {h.link && (
                      <a href={h.link} target="_blank" rel="noreferrer" className="btn-ghost !px-5 !py-2.5 !text-sm">
                        Visit ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
